const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');
const { Types } = require('mongoose');
const dotenv = require('dotenv');

const User = require('../user.model');
const util = require('../util');

dotenv.config();

const saltRounds = Number(process.env.BCRYPT_SALTROUNDS) || 10;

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

    await emailExist(ctx, req.email);

    const doc = { ...req };

    // eslint-disable-next-line no-underscore-dangle
    doc._id = cond._id;
    const token = util.token.generate(doc);

    doc.password = await bcrypt.hash(req.password, saltRounds);
    doc.token = token;

    const user = await User.findOneAndUpdate(cond, doc, queryOptions);
    ctx.set('Auth-Token', token);

    return user;
}

module.exports = signupUser;