const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');

const User = require('../user.model');

const saltRounds = 10;

async function isExistingEmail(ctx, user) {
    const foundUser = await User.findOne({ email: user.email });

    if (foundUser) {
        ctx.throw(httpStatus.NOT_FOUND, 'Existing email');
    }
}

async function exec(ctx, req) {
    await isExistingEmail(ctx, req);

    const doc = { ...req };

    doc.password = await bcrypt.hash(req.password, saltRounds);

    const user = await new User(doc).save();

    // eslint-disable-next-line no-underscore-dangle
    delete user._doc.password;

    return user;
}

module.exports = { exec };