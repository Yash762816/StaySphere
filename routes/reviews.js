const express = require('express');
const router = express.Router({mergeParams : true});
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {reviewschema} = require("../serverValidateSchema.js");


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
router.post("/", validateReview, wrapAsync(async (req, res) => {
    let {id} = req.params;
    let newReview = new Review(req.body.review);
    let listing_r_add =  await Listing.findById(id);
    listing_r_add.review_id.push(newReview); 

    await newReview.save();
    await listing_r_add.save(); //imp, aise database me update hota hai
    req.flash("success", "New Review Added Successfully!");
    res.redirect(`/listings/${id}`);
}));


//Delete Route
router.delete("/:reviewId", wrapAsync(async(req, res) => {
    let {id, reviewId} = req.params;
    await Listing.findByIdAndUpdate(id, {$pull : {review_id : reviewId}});
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review Deleted Successfully!");
    res.redirect(`/listings/${id}`);
}));

module.exports = router;
