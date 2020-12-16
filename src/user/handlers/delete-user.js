const httpStatus = require('http-status-codes');

const User = require('../user.model');

/**
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 * @param {string} id User id
 */
async function deleteUser(ctx, id) {
    const cond = { _id: id };

    const result = await User.deleteOne(cond);

    if (result.deletedCount === 0) {
        ctx.throw(httpStatus.NOT_FOUND, 'User not found');
    }
}

module.exports = deleteUser;
