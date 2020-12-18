const Joi = require('@hapi/joi');

const schema = Joi.object({
    name: Joi.string().trim(),
    email: Joi.string().trim().required(),
    password: Joi.string(),
    phones: Joi.array(),
    zipCode: Joi.string().trim()
}).with('email', 'password');

module.exports = { schema };
