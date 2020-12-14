const httpStatus = require('http-status-codes');

const { schema } = require('../user.schema');

async function validateUser(ctx, next) {
    try {
        await schema.validateAsync(ctx.request.body, { presence: 'required' });
    } catch (err) {
        ctx.throw(httpStatus.BAD_REQUEST, err.message);
    }

    await next();
}

module.exports = validateUser;
