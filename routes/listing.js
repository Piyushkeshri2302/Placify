const express = require("express");
const router  = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingController = require("../controllers/listings.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });



// Index Route    MajorProject/controllers/listings.js
router.route("/")
.get(wrapAsync(listingController.index))
.post(isLoggedIn, upload.single("listing[image]"), validateListing, wrapAsync(listingController.createListing));
    


// New Route(Create: New & Create Route)    controllers/listings.js
router.get("/new" , isLoggedIn, listingController.renderNewForm);

// Delete Route   
router.route("/:id")
.get( isLoggedIn , wrapAsync (listingController.showListing))
.put( isLoggedIn, isOwner, upload.single("listing[image]") ,validateListing, wrapAsync (listingController.updateListing))
.delete( isLoggedIn ,isOwner , wrapAsync (listingController.deleteListings));



// Edit Route(Update: Edit & Update Route) 
router.get("/:id/edit" , isLoggedIn , isOwner ,wrapAsync (listingController.renderEditForm));


module.exports = router;