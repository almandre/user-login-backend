const httpStatus = require('http-status-codes');
const moment = require('moment');

const User = require('../user.model');
const commons = require('../../commons');
const baseHandler = require('./base.handler');

const maximumSessionTime = 30;

function validateSessionTime(ctx, lastLoginTimestamp) {
    const lastLoginDate = moment(lastLoginTimestamp);
    const durationInMinutes = moment().diff(lastLoginDate, 'm');

    if (durationInMinutes >= maximumSessionTime) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid Session');
    }
}

async function handler(ctx) {
    const { token } = ctx.request.header;
    const userId = ctx.params.id;

    commons.db.validateId(ctx, userId);

    if (!token) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
    }

    const user = await User.findOne({ _id: userId });

    if (!user) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
    }

    if (user.token !== token) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Access not allowed');
    }

    validateSessionTime(ctx, user.last_login);

    ctx.body = baseHandler.removePassword(user);
}

module.exports = {
    handler
};