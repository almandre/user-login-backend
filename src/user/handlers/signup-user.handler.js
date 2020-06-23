const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');
const { Types } = require('mongoose');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

const User = require('../user.model');

dotenv.config();

const saltRounds = Number(process.env.BCRYPT_SALTROUNDS) || 10;
const expiresIn = process.env.JWT_EXPIRESIN;
const secret = process.env.JWT_SECRET;

async function emailExist(ctx, email) {
    const foundUser = await User.findOne({ email });

    if (foundUser) {
        ctx.throw(httpStatus.UNPROCESSABLE_ENTITY, 'Email already exists');
    }
}

async function signupUser(ctx, req) {
    const cond = { _id: Types.ObjectId() };
    const projection = { password: 0, token: 0, __v: 0 };
    const queryOptions = { upsert: true, new: true, projection };
    const signOptions = { expiresIn };

    await emailExist(ctx, req.email);

    const session = { ...req };
    delete session.password;
    const token = jwt.sign(session, secret, signOptions);

    const doc = { ...req };
    doc.password = await bcrypt.hash(req.password, saltRounds);
    doc.token = token;

    const user = await User.findOneAndUpdate(cond, doc, queryOptions);
    ctx.set('Auth-Token', token);

    return user;
}

module.exports = signupUser;