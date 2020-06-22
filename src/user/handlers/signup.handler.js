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

async function signup(ctx, req) {
    const cond = { _id: Types.ObjectId() };
    const projection = { password: 0, __v: 0 };
    const queryOptions = { upsert: true, new: true, projection };
    const signOptions = { expiresIn: 1800000 };

    await emailExist(ctx, req.email);

    const doc = { ...req };

    doc.password = await bcrypt.hash(req.password, saltRounds);

    const user = await User.findOneAndUpdate(cond, doc, queryOptions);

    // eslint-disable-next-line no-underscore-dangle
    user.token = jwt.sign(user._doc, 'secret', signOptions);

    return user;
}

module.exports = signup;