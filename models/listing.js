const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema({
    title: {
        type : String,
        required : true
    },
    description: {
        type : String,
    },
    image: {
        type : String,
        default : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpoZEhUKnhRo0JK9D-p09f9OsC9vpte8laIjxldrFv2jMacnmYT0BS8AhF&s=10",
        set : (v) => v === ""? "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpoZEhUKnhRo0JK9D-p09f9OsC9vpte8laIjxldrFv2jMacnmYT0BS8AhF&s=10" : v
    },
    price: {
        type : Number,
        required : true
    },
    location: {
        type : String,
        required : true
    },
    country: {
        type : String,
        required : true
    }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;