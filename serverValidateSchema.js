const Joi = require('joi');

const listingschema_new = Joi.object({
    listing : Joi.object({
        title : Joi.string().required(),
        description : Joi.string().allow("", null),
        image : Joi.string().allow("", null),
        location : Joi.string().required(),
        price : Joi.number().required(),
        country : Joi.string().required()
    }).required()
});

const listingschema_update = Joi.object({
    listing : Joi.object({
        title : Joi.string().required(),
        description : Joi.string().allow("", null),
        image : Joi.string().required(),
        location : Joi.string().required(),
        price : Joi.number().required(),
        country : Joi.string().required()
    }).required()
});

const reviewschema = Joi.object({
    review : Joi.object({
        rating : Joi.number().min(1).max(5).required(),
        comment : Joi.string().min(4).max(2000).required()
    }).required()
});

const signupschema = Joi.object({
    username : Joi.string().required(),
    email : Joi.string().email().required(),
    password : Joi.string().required()
});

const loginschema = Joi.object({
    username : Joi.string().required(),
    password : Joi.string().required()
});

module.exports = {
    listingschema_new, 
    listingschema_update, 
    reviewschema, 
    signupschema, 
    loginschema
};