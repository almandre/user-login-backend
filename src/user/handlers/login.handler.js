const httpStatus = require('http-status-codes');
const guid = require('guid');
const moment = require('moment');
const bcrypt = require('bcrypt');

const User = require('../user.model');
const baseHandler = require('./base.handler');

async function handler(ctx) {
    const req = ctx.request.body;

    if (!req.email) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Email required');
    }

    if (!req.password) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Password required');
    }

    const user = await User.findOne({ email: req.email });

    if (!user) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid user or password');
    }

    const isValid = await bcrypt.compare(req.password, user.password);

    if (!isValid) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Invalid user or password');
    }

    user.token = guid.raw();
    user.last_login = moment().valueOf();

    await user.save();

    ctx.body = baseHandler.removePassword(user);
}

module.exports = { handler };