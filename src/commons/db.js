const mongoose = require('mongoose');
const httpStatus = require('http-status-codes');

function connect() {
    mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
}

function validateId(ctx, id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Invalid id');
    }
}

module.exports = { connect, validateId };