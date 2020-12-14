/* eslint-disable no-underscore-dangle */
const { config, token } = require('../../commons');

const secret = config.JWT.SECRET;

async function generateToken(ctx, next) {
    await next();

    const user = ctx.body;

    const _token = await token.generate(user, secret);

    const { session } = ctx;

    session.user = {
        id: user._id,
        name: user.name,
        token: _token
    };

    ctx.set('Authorization', _token);
}

module.exports = generateToken;
