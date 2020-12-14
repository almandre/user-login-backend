const httpStatus = require('http-status-codes');

const User = require('../user.model');

/**
 * Evaluate if user exits
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 * @param {User} user User Model
 */
function userExist(ctx, user) {
    if (!user) {
        ctx.throw(httpStatus.NOT_FOUND, 'User not found');
    }
}

/**
 * Find user in database
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 * @param {string} id User id
 * @param {any} projection optional fields to return
 */
async function getUser(ctx, id, projection = {}) {
    const cond = { _id: id };

    const user = await User.findOne(cond, projection);

    userExist(ctx, user);

    return user;
}

module.exports = getUser;
