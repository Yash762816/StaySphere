require("dotenv").config();

const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require('method-override');
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const ejsmate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingschema_new, listingschema_update, reviewschema} = require("./serverValidateSchema.js");

app.set("views", path.join(__dirname, "views")); // for ejs
app.set("view engine", "ejs"); // for ejs
app.use(express.static(path.join(__dirname, "public")));// static files serve karne k liye
app.use(express.urlencoded({extended : true})); // req.body ko parse karta hai  
app.use(methodOverride("_method")); // for other method overrides
app.engine("ejs", ejsmate); // to use ejs mate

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

//Index Route
app.get("/listings",wrapAsync(async (req,res) => {
    let allListing = await Listing.find();
    res.render("listing/index.ejs",{allListing});
}));

//new route
app.get("/listings/new", (req,res) => {
    res.render("listing/new.ejs");
});


//middleware for validating schema of new route at server side
const validateListing_new = (req, res, next) => {
    let result = listingschema_new.validate(req.body);
    // console.log(result.error);
    if(result.error){
        throw new ExpressError(400, result.error);
    }
    else{
        next();
    }
}

//create route
app.post("/listings", validateListing_new, wrapAsync(async (req,res) => {
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
}));

//Show route
app.get("/listings/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    let details = await Listing.findById(id).populate("review_id");
    res.render("listing/show.ejs", {details});
}));

//edit route
app.get("/listings/:id/edit", wrapAsync(async (req,res) => {
    let {id} = req.params;
    let details = await Listing.findById(id);
    res.render("listing/edit.ejs",{details});
}));


//middleware for validating schema of update route at server side
const validateListing_update = (req, res, next) => {
    let result = listingschema_update.validate(req.body);
    // console.log(result.error);
    if(result.error){
        throw new ExpressError(400, result.error);
    }
    else{
        next();
    }
}

//update route
app.patch("/listings/:id", validateListing_update, wrapAsync(async (req,res) => {
    let {id} = req.params;
    let newdetails = req.body.listing;
    await Listing.findByIdAndUpdate(id,newdetails);
    res.redirect(`/listings/${id}`);
}));




//destroy route
app.delete("/listings/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
}));



//Reviews

const validateReview = (req, res, next) => {
    let result = reviewschema.validate(req.body);
    if(result.error){
        throw new ExpressError(400, result.error);
    }
    else{
        next();
    }
}


//Create Route
app.post("/listings/:id/reviews", validateReview, wrapAsync(async (req, res) => {
    let {id} = req.params;
    let newReview = new Review(req.body.review);
    let listing_r_add =  await Listing.findById(id);
    listing_r_add.review_id.push(newReview); 

    await newReview.save();
    await listing_r_add.save(); //imp, aise database me update hota hai

    res.redirect(`/listings/${id}`);
}));


//Delete Route
app.delete("/listings/:id/reviews/:reviewId", wrapAsync(async(req, res) => {
    let {id, reviewId} = req.params;
    await Listing.findByIdAndUpdate(id, {$pull : {review_id : reviewId}});
    await Review.findByIdAndDelete(reviewId);
    res.redirect(`/listings/${id}`);
}));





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