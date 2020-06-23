const httpStatus = require('http-status-codes');

const signupUser = require('./handlers/signup-user.handler');
const loginUser = require('./handlers/login-user.handler');
const getUser = require('./handlers/get-user.handler');

async function signup(ctx) {
    const req = ctx.request.body;

    const user = await signupUser(ctx, req);

    ctx.body = user;

    ctx.status = httpStatus.CREATED;
}

async function login(ctx) {
    const req = ctx.request.body;

    const user = await loginUser(ctx, req.email, req.password);

    ctx.body = user;
}

async function get(ctx) {
    const { id } = ctx.params;
    const { token } = ctx.request.header;

    const user = await getUser(ctx, id, token);

    ctx.body = user;
}

module.exports = { signup, login, get };