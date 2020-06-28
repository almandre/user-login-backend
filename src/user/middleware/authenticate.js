const httpStatus = require('http-status-codes');

const util = require('../util');
const userHandlers = require('../handlers');

function validateToken(ctx, source, target) {
    if (source !== target) {
        ctx.throw(httpStatus.CONFLICT, 'Access not allowed');
    }
}

async function authenticate(ctx, next) {
    const token = ctx.request.header['auth-token'];
    let user;

    try {
        const decodedToken = util.token.verify(token);

        // eslint-disable-next-line no-underscore-dangle
        user = await userHandlers.getUser(ctx, decodedToken._id);
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid Session');
        }

        if (err.status === httpStatus.NOT_FOUND) {
            ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
        }

        ctx.throw(httpStatus.UNAUTHORIZED, err.message);
    }

    if (user) {
        // eslint-disable-next-line no-underscore-dangle
        validateToken(ctx, user._doc.token, token);
    }

    await next();
}

module.exports = authenticate;