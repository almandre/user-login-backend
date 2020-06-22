const httpStatus = require('http-status-codes');
const moment = require('moment');

const User = require('../user.model');

const maximumSessionTime = 30;

function validateSessionTime(ctx, lastLoginTimestamp) {
    const lastLoginDate = moment(lastLoginTimestamp);
    const durationInMinutes = moment().diff(lastLoginDate, 'm');

    if (durationInMinutes >= maximumSessionTime) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid Session');
    }
}

function userExist(ctx, user) {
    if (user) {
        return;
    }

    ctx.throw(httpStatus.NOT_FOUND, 'User not found');
}

async function getUser(ctx, id) {
    const user = await User.findOne({ _id: id }, { password: 0, __v: 0 });

    userExist(ctx, user);

    validateSessionTime(ctx, user.last_login);

    return user;
}

module.exports = getUser;