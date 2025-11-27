const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URl = "mongodb://127.0.0.1:27017/wanderlust";
    
main()
 .then(() => {
    console.log("connected to DB");
 })
 .catch((err) => {
    console.log(err);
    
 });

async function main() {
    await mongoose.connect(MONGO_URl);
}

const initDB = async () => {
    await Listing.deleteMany({});
    // Convert image object to string (url) and add default geometry
    const listings = initData.data.map(listing => ({
        ...listing, 
        owner:"68bd59f0968cf2b5c0d79403",
        image: typeof listing.image === "object" ? listing.image.url : listing.image,
        geometry: {
            type: "Point",
            coordinates: [0, 0] // Default coordinates; update with real values as needed
        }
    }));
    await Listing.insertMany(listings);
    console.log("data was initialize");
}

initDB();
