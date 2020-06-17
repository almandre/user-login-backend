const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');

function validateId(ctx, id) {
    if (!Types.ObjectId.isValid(id)) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Invalid id');
    }
}

module.exports = { validateId };