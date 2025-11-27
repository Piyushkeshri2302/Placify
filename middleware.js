const Listing = require("./models/listing");
const Review = require("./models/review");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema,requireSchema, } = require("./schema.js");

module.exports.isLoggedIn = (req, res, next) => {
    // console.log(req.user); loggin h ya nhi h
    
     if(!req.isAuthenticated()) {
        // redirectUrl save
        req.session.redirectUrl = req.originalUrl;
        req.flash("error","you must be logged in to create listings!");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl =  (req, res, next) =>{
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

// isOwner module: wo owner h wahi edit or delete kr sakta h
module.exports.isOwner = async (req ,res , next) => {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if (!listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "you are not the owner of this listings");
        return res.redirect("/listings");
    }
    next();
}

// validateLitings
module.exports.validateListing = (req ,res,next ) => {
    // Convert lng and lat to numbers
    if (req.body.lng) {
        req.body.lng = parseFloat(req.body.lng);
    }
    if (req.body.lat) {
        req.body.lat = parseFloat(req.body.lat);
    }
    
    // If coordinates are missing/invalid, populate with defaults from env or fallback
    const defLng = Number(process.env.DEFAULT_LNG) || 77.1025;
    const defLat = Number(process.env.DEFAULT_LAT) || 28.7041;
    if (!req.body.lng || !req.body.lat || isNaN(req.body.lng) || isNaN(req.body.lat)) {
        req.body.lng = defLng;
        req.body.lat = defLat;
    }
    
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

// validateReview
module.exports.validateReview = (req, res, next) => {
    let { error } = requireSchema.validate(req.body);
    
    if(error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};



module.exports.isReviewAuthor = async (req ,res , next) => {
    let { id,reviewId } = req.params;
    let review = await Review.findById(reviewId);
    if (!review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "you are not the owner of this listings");
        return res.redirect("/listings");
    }
    next();
};




