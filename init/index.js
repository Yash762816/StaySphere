const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const mongoose = require("mongoose");
const data = require("./data.js");
const Listing = require("../models/listing.js");


mongoose.connect(process.env.DB_URL)
    .then(() => {
        console.log("MongoDB Connected");
    })
    .catch((err) => {
        console.log("Error in Connection with DB");
    });

Listing.insertMany(data).then((res) => {
    console.log("Data Added Successfully");
}).catch((err) => {
    console.log(err);
})
