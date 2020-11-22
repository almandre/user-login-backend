const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');
const { Types } = require('mongoose');

const User = require('../user.model');
const { config, token } = require('../../commons');

const saltRounds = Number(config.BCRYPT.SALTROUNDS) || 10;
const secret = config.JWT.SECRET;

/**
 * Evaluate if user email exists in database
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 * @param {string} email User email
 */
async function emailExist(ctx, email) {
    const foundUser = await User.findOne({ email });

    if (foundUser) {
        ctx.throw(httpStatus.UNPROCESSABLE_ENTITY, 'Email already exists');
    }
}

/**
 * Signup user in database
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 * @param {any} req User data
 */
async function signupUser(ctx, req) {
    const cond = { _id: Types.ObjectId() };
    const projection = { password: 0, token: 0, __v: 0 };
    const queryOptions = { upsert: true, new: true, projection };

    await emailExist(ctx, req.email);

    const doc = { ...req };

    // eslint-disable-next-line no-underscore-dangle
    doc._id = cond._id;
    // eslint-disable-next-line no-underscore-dangle
    const _token = token.generate(doc, secret);

    doc.password = await bcrypt.hash(req.password, saltRounds);
    doc.token = _token;

    const user = await User.findOneAndUpdate(cond, doc, queryOptions);
    ctx.set('Auth-Token', _token);

    return user;
}

module.exports = signupUser;