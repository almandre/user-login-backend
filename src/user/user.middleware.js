const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');
const jwt = require('jsonwebtoken');

const { schema } = require('./user.schema');

async function validateUser(ctx, next) {
    try {
        await schema.validateAsync(ctx.request.body, { presence: 'required' });
    } catch (err) {
        ctx.throw(httpStatus.BAD_REQUEST, err.message);
    }

    await next();
}

async function validateLogin(ctx, next) {
    try {
        await schema.validateAsync(ctx.request.body);
    } catch (err) {
        ctx.throw(httpStatus.BAD_REQUEST, err.message);
    }

    await next();
}

async function validateId(ctx, next) {
    const { id } = ctx.params;

    if (!Types.ObjectId.isValid(id)) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Invalid id');
    }

    await next();
}

async function authenticate(ctx, next) {
    const { token } = ctx.request.header;
    const verifyOptions = { expiresIn: 1800000 };

    try {
        jwt.verify(token, 'secret', verifyOptions);
    } catch (err) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
    }

    await next();
}

module.exports = {
 validateUser,
 validateLogin,
 validateId,
 authenticate
};