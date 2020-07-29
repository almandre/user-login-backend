const httpStatus = require('http-status-codes');
const moment = require('moment');
const bcrypt = require('bcrypt');

const User = require('../user.model');
const util = require('../util');

/**
 * Validate the user password
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 * @param {string} data The data with no encrypted
 * @param {string} encrypted The data to be compared against
 */
async function validatePassword(ctx, data, encrypted) {
    const isValid = await bcrypt.compare(data, encrypted);

    if (!isValid) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid user or password');
    }
}

/**
 * Log user into the application
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 * @param {string} email User email
 * @param {string} password User password
 */
async function loginUser(ctx, email, password) {
    const cond = { email };
    const projection = { token: 0, __v: 0 };
    const queryOptions = { new: true, projection: { password: 0, token: 0, __v: 0 } };

    let user = await User.findOne(cond, projection);

    if (user) {
        await validatePassword(ctx, password, user.password);

        user.last_login = moment().valueOf();

        const token = util.token.generate(user);
        user.token = token;

        user = await User.findOneAndUpdate(cond, user, queryOptions);
        ctx.set('Auth-Token', token);
    } else {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid user or password');
    }

    return user;
}

module.exports = loginUser;