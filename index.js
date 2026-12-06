require("dotenv").config();

const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require('method-override');
const Listing = require("./models/listing.js");
const ejsmate = require("ejs-mate");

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
app.get("/listings",async (req,res) => {
    let allListing = await Listing.find();
    res.render("listing/index.ejs",{allListing});
});

//new route
app.get("/listings/new", (req,res) => {
    res.render("listing/new.ejs");
});

//create route
app.post("/listings", async (req,res) => {
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
})

//Show route
app.get("/listings/:id", async (req,res) => {
    let {id} = req.params;
    let details = await Listing.findById(id);
    res.render("listing/show.ejs", {details});
});

//edit route
app.get("/listings/:id/edit", async (req,res) => {
    let {id} = req.params;
    let details = await Listing.findById(id);
    res.render("listing/edit.ejs",{details});
});

//update route
app.patch("/listings/:id", async (req,res) => {
    let {id} = req.params;
    let newdetails = req.body.listing;
    await Listing.findByIdAndUpdate(id,newdetails);
    res.redirect(`/listings/${id}`);
});

//destroy route
app.delete("/listings/:id", async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
})