const mongoose = require('mongoose');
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
        areaCode: { type: Number }
    }],
    zipCode: { type: String },
    geolocation: {
        location: {
            lat: { type: Number },
            lng: { type: Number }
        },
        accuracy: { type: Number }
    },
    token: { type: String },
    dateCreated: { type: Number, default: signupDate },
    date_modified: { type: Number },
    lastLogin: { type: Number, default: signupDate }
});

module.exports = mongoose.model('User', UserSchema);
