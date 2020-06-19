const httpStatus = require('http-status-codes');

const signupHandler = require('./handlers/signup.handler');
const loginHandler = require('./handlers/login.handler');
const getUserHandler = require('./handlers/get-user.handler');

function removePassword(ctx, user) {
    // eslint-disable-next-line no-underscore-dangle
    const res = { ...user._doc };
    delete res.password;

    return res;
}

async function signup(ctx) {
    const req = ctx.request.body;

    await signupHandler.validate(ctx, req);

    const user = await signupHandler.exec(ctx, req);

    ctx.body = removePassword(ctx, user);

    ctx.status = httpStatus.CREATED;
}

async function login(ctx) {
    const req = ctx.request.body;

    loginHandler.validate(ctx, req);

    const user = await loginHandler.exec(ctx, req);

    ctx.body = removePassword(ctx, user);
}

async function getUser(ctx) {
    const { id } = ctx.params;
    const { token } = ctx.request.header;

    getUserHandler.validate(ctx, id, token);

    const user = await getUserHandler.exec(ctx, id, token);

    ctx.body = removePassword(ctx, user);
}

module.exports = { signup, login, getUser };