const express = require('express');
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");


router.get("/signup", (req , res) => {
    res.render("user/signup.ejs");
});

router.post("/signup", async(req , res) => {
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

module.exports = router;