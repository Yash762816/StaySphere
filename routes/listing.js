const express = require('express');
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingschema_new, listingschema_update} = require("../serverValidateSchema.js");

//Index Route
router.get("/",wrapAsync(async (req,res) => {
    let allListing = await Listing.find();
    res.render("listing/index.ejs",{allListing});
}));

//new route
router.get("/new", (req,res) => {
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
router.post("/", validateListing_new, wrapAsync(async (req,res) => {
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    req.flash("success", "New Listing Added Successfully!");
    res.redirect("/listings");
}));

//Show route
router.get("/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    let details = await Listing.findById(id).populate("review_id");
    if(details){
        res.render("listing/show.ejs", {details});
    }
    else {
        req.flash("failure" , "Listing that You Requested Not Found :(");
        res.redirect("/listings");
    }
}));

//edit route
router.get("/:id/edit", wrapAsync(async (req,res) => {
    let {id} = req.params;
    let details = await Listing.findById(id);
    if(details){
        res.render("listing/edit.ejs",{details});
    }
    else {
        req.flash("failure" , "Listing that You Requested Not Found :(");
        res.redirect("/listings");
    }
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
router.patch("/:id", validateListing_update, wrapAsync(async (req,res) => {
    let {id} = req.params;
    let newdetails = req.body.listing;
    await Listing.findByIdAndUpdate(id,newdetails);
    req.flash("success", "Listing Updated Successfully!");
    res.redirect(`/listings/${id}`);
}));

//destroy route
router.delete("/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted Successfully!");
    res.redirect("/listings");
}));


module.exports = router;