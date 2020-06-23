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

function validateToken(ctx, user, token) {
    if (user) {
        if (user.token === token) {
            return;
        }
    }

    ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
}

async function getUser(ctx, id, token) {
    const user = await User.findOne({ _id: id }, { password: 0, __v: 0 });

    validateToken(ctx, user, token);

    validateSessionTime(ctx, user.last_login);

    return user;
}

module.exports = getUser;