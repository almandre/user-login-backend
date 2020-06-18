const mongoose = require('mongoose');
const guid = require('guid');
const moment = require('moment');

const { Schema } = mongoose;

const signupDate = moment().valueOf();

const UserSchema = new Schema({
    id: { type: Schema.Types.ObjectId },
    name: { type: String },
    email: { type: String },
    password: { type: String },
    phones: [{
        number: { type: Number },
        area_code: { type: Number }
    }],
    zip_code: { type: String },
    token: { type: String, default: guid.raw() },
    date_created: { type: Number, default: signupDate },
    date_modified: { type: Number },
    last_login: { type: Number, default: signupDate }
});

module.exports = mongoose.model('User', UserSchema);