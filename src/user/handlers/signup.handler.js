/* eslint-disable no-underscore-dangle */
const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');

const User = require('../user.model');

const saltRounds = 10;

async function isExistingEmail(ctx, email) {
    const foundUser = await User.findOne({ email });

    if (foundUser) {
        ctx.throw(httpStatus.NOT_FOUND, 'Existing email');
    }
}

async function exec(ctx, req) {
    await isExistingEmail(ctx, req.email);

    const doc = { ...req };

    doc.password = await bcrypt.hash(req.password, saltRounds);

    const user = await new User(doc).save();

    delete user._doc.password;
    delete user._doc.__v;

    return user;
}

module.exports = { exec };