const Listing = require("../models/listing");
const Review = require("../models/review");

// routes/review.js
module.exports.createReview = async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }
        
        // Ensure geometry exists before saving
        if (!listing.geometry || !listing.geometry.type) {
            listing.geometry = {
                type: "Point",
                coordinates: listing.geometry?.coordinates || [0, 0]
            };
        }
        
        const newReview = new Review(req.body.review);
        newReview.author = req.user._id;

        listing.reviews.push(newReview);

        await newReview.save();
        await listing.save();

        req.flash("success", "New Review Created!");
        res.redirect(`/listings/${listing._id}`);
    } catch (err) {
        console.log(err);
        req.flash("error", "Could not create review");
        res.redirect("/listings");
    }
};

module.exports.deleteReview = async (req, res) => {
    try {
        const { id, reviewId } = req.params;
        await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
        await Review.findByIdAndDelete(reviewId);

        req.flash("success", "Review Deleted!");
        res.redirect(`/listings/${id}`);
    } catch (err) {
        console.log(err);
        req.flash("error", "Could not delete review");
        res.redirect("/listings");
    }
};