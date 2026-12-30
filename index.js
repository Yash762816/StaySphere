require("dotenv").config();

const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require('method-override');
const ejsmate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

//routes
const listingRoute = require("./routes/listing.js");
const reviewRoute = require("./routes/review.js");
const userRoute = require("./routes/user.js");

const sessionOptions = {
    secret : process.env.sessionOptions_Secret,
    resave : false,
    saveUninitialized : false,
    cookie : {
        httpOnly : true,
        maxAge : 1000 * 60 * 60 * 24 * 7
    }
}

app.set("views", path.join(__dirname, "views")); // for ejs
app.set("view engine", "ejs"); // for ejs
app.use(express.static(path.join(__dirname, "public")));// static files serve karne k liye
app.use(express.urlencoded({extended : true})); // req.body ko parse karta hai  
app.use(methodOverride("_method")); // for other method overrides
app.engine("ejs", ejsmate); // to use ejs mate
app.use(session(sessionOptions)); // to use session
app.use(flash()); // to use flash

//passports
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.listen(8080, () => {
    console.log("Server is working");
});

mongoose.connect(process.env.DB_URL)
    .then(() => {
        console.log("MongoDB Connected");
    })
    .catch((err) => {
        console.log("Error in Connection with DB");
    });


app.use((req , res , next) => {
    res.locals.successMsg = req.flash("success");
    res.locals.failureMsg = req.flash("failure");
    next();
});

app.get("/demouser", async (req, res) => {
    let fakeUser = new User({
        email : "fakeuser022@gmail.com",
        username : "#fakeuser"
    });
    let result = await User.register(fakeUser , "fakekapasscode143");
    res.send(result);
});

//Listing routes
app.use("/listings", listingRoute);

//Review routes
app.use("/listings/:id/reviews",reviewRoute);

//User routes
app.use("/", userRoute);


//Recieves request for all routes if no above route will respond
app.all("/{*splat}",(req, res, next) => {
    throw new ExpressError(404, "Page Not Found!"); // Ek acha sa pura ejs page render kara skte hai
});

//Error handling middleware
app.use((err,req,res,next) => {
    let {status = 500, message = "Something Went Wrong!"} = err;
    res.status(status).render("error.ejs",{message});
    // res.status(status).send(message);
});