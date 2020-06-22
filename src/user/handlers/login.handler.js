const httpStatus = require('http-status-codes');
const guid = require('guid');
const moment = require('moment');
const bcrypt = require('bcrypt');

const User = require('../user.model');

async function validateLogin(ctx, user, password) {
    if (user) {
        const isValid = await bcrypt.compare(password, user.password);

        if (isValid) {
            return;
        }
    }

    ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid user or password');
}

async function exec(ctx, email, password) {
    const cond = { email };
    const projection = { password: 0, __v: 0 };
    const options = { new: true, projection };

    let user = await User.findOne(cond);

    await validateLogin(ctx, user, password);

    user.token = guid.raw();
    user.last_login = moment().valueOf();

    user = await User.findOneAndUpdate(cond, user, options);

    return user;
}

module.exports = { exec };