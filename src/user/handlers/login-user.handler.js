const httpStatus = require('http-status-codes');
const moment = require('moment');
const bcrypt = require('bcrypt');

const User = require('../user.model');
const util = require('../util');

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
    const projection = { token: 0, __v: 0 };
    const queryOptions = { new: true, projection: { password: 0, token: 0, __v: 0 } };

    let user = await User.findOne(cond, projection);

    await validateLogin(ctx, user, password);

    user.last_login = moment().valueOf();

    const token = util.token.generate(user);
    user.token = token;

    user = await User.findOneAndUpdate(cond, user, queryOptions);
    ctx.set('Auth-Token', token);

    return user;
}

module.exports = loginUser;