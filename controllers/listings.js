const Listing = require("../models/listing");
const API_KEY = process.env.API_KEY;


module.exports.index = async (req,res) => {
    const allListings =  await Listing.find({});
    res.render("listings/index.ejs", {allListings});
};

module.exports.renderNewForm =  (req,res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({ 
        path: "reviews", 
        populate: {
            path: "author",
        },
    })
    .populate("owner");  

    if(!listing) {
        req.flash("error","Listing you requested for does not exist");
        res.redirect("/listings");
        return;
    }
    console.log(listing);
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {

      try {
        const listingData = req.body.listing || {};

        // accept coordinates either at top-level `req.body.lng/lat` or under `req.body.listing.lng/lat`
        const rawLng = req.body.lng ?? (req.body.listing && req.body.listing.lng);
        const rawLat = req.body.lat ?? (req.body.listing && req.body.listing.lat);

        let lng = Number(rawLng);
        let lat = Number(rawLat);

        // If coordinates are invalid/missing,
        if (isNaN(lng) || isNaN(lat)) {
            const defLng = Number(process.env.DEFAULT_LNG) || 77.1025; // Default to Delhi-ish
            const defLat = Number(process.env.DEFAULT_LAT) || 28.7041;
            lng = defLng;
            lat = defLat;
        }

        // Ensure textual location is set (from form or default)
        if (!listingData.location || listingData.location.trim() === "") {
            listingData.location = process.env.DEFAULT_LOCATION || "Default Location";
        }

        // Handle optional file upload
        let imageObj = undefined;
        if (typeof req.file !== "undefined") {
            imageObj = { url: req.file.path, filename: req.file.filename };
        }

        const newListing = new Listing({
            ...listingData,
            owner: req.user && req.user._id,
            image: imageObj,
            geometry: {
                type: "Point",
                coordinates: [lng, lat]
            }
        });

        await newListing.save();

        req.flash("success", "New Listing Created!");
        res.redirect("/listings");

    } catch (err) {
        console.log(err);
        req.flash("error", "Something went wrong!");
        res.redirect("/listings/new");
    }
};

module.exports.renderEditForm = async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error","Listing you requested for does not exist");
        res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250"); // Resize for display purpose only
    res.render("listings/edit.ejs",{listing, originalImageUrl});
};

module.exports.updateListing = async(req,res) => {

    let {id} = req.params;
    
    // Get existing listing to preserve geometry
    let listing = await Listing.findById(id);
    
    // Update listing fields
    const updateData = {...req.body.listing};
    
    // Handle geometry if coordinates are provided
    const rawLng = req.body.lng ?? (req.body.listing && req.body.listing.lng);
    const rawLat = req.body.lat ?? (req.body.listing && req.body.listing.lat);
    
    if (rawLng && rawLat) {
        const lng = Number(rawLng);
        const lat = Number(rawLat);
        
        if (!isNaN(lng) && !isNaN(lat)) {
            updateData.geometry = {
                type: "Point",
                coordinates: [lng, lat]
            };
        }
    }
    
    // Update the listing with the update data
    listing = await Listing.findByIdAndUpdate(id, updateData, { new: true });

    if(typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        await listing.save();
    }
    
    req.flash("success","Listing Updated!");
    res.redirect("/listings");
};

module.exports.deleteListings = async(req,res) => {
    let {id} =  req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
};


