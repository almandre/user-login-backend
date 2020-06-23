const httpStatus = require('http-status-codes');
const moment = require('moment');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

const User = require('../user.model');

dotenv.config();

const secret = process.env.JWT_SECRET;
const expiresIn = process.env.JWT_EXPIRESIN;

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
    const projection = { password: 0, token: 0, __v: 0 };
    const queryOptions = { new: true, projection };
    const signOptions = { expiresIn };

    let user = await User.findOne(cond, { token: 0, __v: 0 });

    await validateLogin(ctx, user, password);

    user.last_login = moment().valueOf();

    // eslint-disable-next-line no-underscore-dangle
    const session = { ...user._doc };
    delete session.password;
    const token = jwt.sign(session, secret, signOptions);

    user.token = token;
    user = await User.findOneAndUpdate(cond, user, queryOptions);
    ctx.set('Auth-Token', token);

    return user;
}

module.exports = loginUser;