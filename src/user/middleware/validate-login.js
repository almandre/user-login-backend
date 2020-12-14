const httpStatus = require('http-status-codes');

const { schema } = require('../user.schema');

async function validateLogin(ctx, next) {
    try {
        await schema.validateAsync(ctx.request.body);
    } catch (err) {
        ctx.throw(httpStatus.BAD_REQUEST, err.message);
    }

    await next();
}

module.exports = validateLogin;
