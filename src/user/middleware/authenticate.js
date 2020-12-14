/* eslint-disable no-underscore-dangle */
const httpStatus = require('http-status-codes');

const { token, config } = require('../../commons');

const secret = config.JWT.SECRET;

function validateToken(ctx, _token) {
    const { user } = ctx.session;

    if (user) {
        if (user.token !== _token) {
            ctx.throw(httpStatus.CONFLICT, 'Access not allowed');
        }
    } else {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
    }
}

async function authenticate(ctx, next) {
    const _token = ctx.request.header['authorization'];

    try {
        token.verify(_token, secret);

        validateToken(ctx, _token);
    } catch (err) {
        ctx.throw(httpStatus.UNAUTHORIZED, err.message);
    }

    await next();
}

module.exports = authenticate;
