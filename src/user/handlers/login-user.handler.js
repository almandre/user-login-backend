const httpStatus = require('http-status-codes');
const moment = require('moment');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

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

async function loginUser(ctx, email, password) {
    const cond = { email };
    const projection = { password: 0, __v: 0 };
    const queryOptions = { new: true, projection };

    let user = await User.findOne(cond);

    await validateLogin(ctx, user, password);

    // eslint-disable-next-line no-underscore-dangle
    user.token = jwt.sign(String(user._id) + String(user.last_login), 'secret');
    user.last_login = moment().valueOf();

    user = await User.findOneAndUpdate(cond, user, queryOptions);

    return user;
}

module.exports = loginUser;