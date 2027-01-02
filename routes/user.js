const express = require('express');
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const passport = require("passport");
const {signupschema, loginschema} = require("../serverValidateSchema.js");

//signup
router.get("/signup", (req , res) => {
    res.render("user/signup.ejs");
});


//middleware for validating schema of signup at server side
const validateSignup = (req, res, next) => {
    let result = signupschema.validate(req.body);
    if(result.error) throw new ExpressError(400, result.error);
    else next();
}

router.post("/signup", validateSignup, async(req , res) => {
    try{
        let {email , username , password} = req.body;
        let newUser = new User({email , username});
        let result = await User.register(newUser , password);
        console.log(result);
        req.flash("success" , "Welcome to StaySphere");
        res.redirect("/listings");
    }
    catch(err){
        let message = err.message;
        if (err.code === 11000) {
            message = "A user with the given email is already registered";
        }
        req.flash("failure" , message);
        res.redirect("/signup");
    }
});
 

//login
router.get("/login", (req , res) => {
    res.render("user/login.ejs");
});

//middleware for validating schema of login at server side
const validateLogin = (req, res, next) => {
    let result = loginschema.validate(req.body);
    if(result.error) throw new ExpressError(400, result.error);
    else next();
}

const userAuth = passport.authenticate("local", {
    failureRedirect: "/login", 
    failureFlash : {type : "failure"}
});

router.post("/login", validateLogin, userAuth, (req , res) => {
    req.flash("success", "Welcome Back! You are logged in...");
    res.redirect("/listings");
});

module.exports = router;