const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');

async function validateId(ctx, next) {
    const { id } = ctx.params;

    if (!Types.ObjectId.isValid(id)) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Invalid id');
    }

    await next();
}

module.exports = validateId;
