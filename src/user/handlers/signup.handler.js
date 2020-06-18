const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');

const User = require('../user.model');
const baseHandler = require('./base.handler');

const saltRounds = 10;

async function validate(ctx, user) {
    if (!user.name) ctx.throw(httpStatus.BAD_REQUEST, 'Name required');
    if (!user.email) ctx.throw(httpStatus.BAD_REQUEST, 'Email required');
    if (!user.password) ctx.throw(httpStatus.BAD_REQUEST, 'Password required');
    if (!user.phones) ctx.throw(httpStatus.BAD_REQUEST, 'Phone required');
    if (!user.zip_code) ctx.throw(httpStatus.BAD_REQUEST, 'Zip code required');

    const foundUser = await User.findOne({ email: user.email });

    if (foundUser) {
        ctx.throw(httpStatus.NOT_FOUND, 'Existing email');
    }
}

async function handler(ctx) {
    const req = { ...ctx.request.body };

    await validate(ctx, req);

    req.password = await bcrypt.hash(req.password, saltRounds);

    const user = await new User(req).save();

    ctx.status = httpStatus.CREATED;

    ctx.body = baseHandler.removePassword(user);
}

module.exports = { handler };