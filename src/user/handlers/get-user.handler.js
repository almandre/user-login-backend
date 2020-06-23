const httpStatus = require('http-status-codes');

const User = require('../user.model');

function userExist(ctx, user) {
    if (!user) {
        ctx.throw(httpStatus.NOT_FOUND, 'User not found');
    }
}

async function getUser(ctx, id, projection = {}) {
    const cond = { _id: id };

    const user = await User.findOne(cond, projection);

    userExist(ctx, user);

    return user;
}

module.exports = getUser;