const httpStatus = require('http-status-codes');
const mongoose = require('mongoose');

const { Types } = mongoose;

function validateId(ctx, id) {
    if (!Types.ObjectId.isValid(id)) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Invalid id');
    }
}

module.exports = { validateId };