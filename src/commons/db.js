const mongoose = require('mongoose');

const { Types } = mongoose;

function connect() {
    mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
}

function isValidId(id) {
    return Types.ObjectId.isValid(id);
}

module.exports = { connect, isValidId };