const httpStatus = require('http-status-codes');
const guid = require('guid');
const moment = require('moment');
const bcrypt = require('bcrypt');

const User = require('../user.model');

async function validateLogin(ctx, user, req) {
    if (user) {
        const isValid = await bcrypt.compare(req.password, user.password);

        if (isValid) {
            return;
        }
    }

    ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid user or password');
}

function validate(ctx, req) {
    if (!req.email) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Email required');
    }

    if (!req.password) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Password required');
    }
}

async function exec(ctx, req) {
    const user = await User.findOne({ email: req.email });

    await validateLogin(ctx, user, req);

    user.token = guid.raw();
    user.last_login = moment().valueOf();

    await user.save();

    // eslint-disable-next-line no-underscore-dangle
    delete user._doc.password;

    return user;
}

module.exports = { validate, exec };