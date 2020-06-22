const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');

const { schema } = require('../user.schema');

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

async function validateUserQuery(ctx, next) {
    const { id } = ctx.params;
    const { token } = ctx.request.header;

    if (!Types.ObjectId.isValid(id)) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Invalid id');
    }

    if (!token) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
    }

    await next();
}

module.exports = { validateUser, validateLogin, validateUserQuery };