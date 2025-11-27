const Joi = require("joi");
const review = require("./models/review");

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().optional(),
        country: Joi.string().required(),
        price: Joi.number().required().min(0),
        image: Joi.string().allow("",null),
    })
    .required(),
    lng: Joi.number().optional().messages({
        'number.base': '"lng" must be a number'
    }),
    lat: Joi.number().optional().messages({
        'number.base': '"lat" must be a number'
    }),
}).unknown(true);


module.exports.requireSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        Comment: Joi.string().required(),
    }).required(),
});