const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const getUser = require('./handlers/get-user.handler');

const { schema } = require('./user.schema');

dotenv.config();

const secret = process.env.JWT_SECRET;
const expiresIn = process.env.JWT_EXPIRESIN;

function validateToken(ctx, source, target) {
    if (source !== target) {
        ctx.throw(httpStatus.CONFLICT, 'Access not allowed');
    }
}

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
    const token = ctx.request.header['auth-token'];
    let user;

    try {
        const decodedToken = jwt.verify(token, secret, { expiresIn });

        // eslint-disable-next-line no-underscore-dangle
        user = await getUser(ctx, decodedToken._id);
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid Session');
        }

        if (err.status === httpStatus.NOT_FOUND) {
            ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
        }

        ctx.throw(httpStatus.UNAUTHORIZED, err.message);
    }

    // eslint-disable-next-line no-underscore-dangle
    validateToken(ctx, user._doc.token, token);

    await next();
}

module.exports = {
 validateUser,
 validateLogin,
 validateId,
 authenticate
};