const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');
const { Types } = require('mongoose');
const jwt = require('jsonwebtoken');

const User = require('../user.model');

const saltRounds = 10;

async function emailExist(ctx, email) {
    const foundUser = await User.findOne({ email });

    if (foundUser) {
        ctx.throw(httpStatus.NOT_FOUND, 'Existing email');
    }
}

async function signupUser(ctx, req) {
    const id = Types.ObjectId();
    const projection = { password: 0, __v: 0 };
    const queryOptions = { upsert: true, new: true, projection };

    await emailExist(ctx, req.email);

    const doc = { ...req };

    doc.password = await bcrypt.hash(req.password, saltRounds);

    doc.token = jwt.sign(id.toHexString(), 'secret');

    const user = await User.findOneAndUpdate({ _id: id }, doc, queryOptions);

    return user;
}

module.exports = signupUser;