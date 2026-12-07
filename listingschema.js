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

module.exports = {listingschema_new, listingschema_update};