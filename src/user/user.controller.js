const httpStatus = require('http-status-codes');

const userHandlers = require('./handlers');

async function signup(ctx) {
    const req = ctx.request.body;

    const user = await userHandlers.signupUser(ctx, req);

    ctx.body = user;

    ctx.status = httpStatus.CREATED;
}

async function login(ctx) {
    const req = ctx.request.body;

    const user = await userHandlers.loginUser(ctx, req.email, req.password);

    ctx.body = user;
}

async function get(ctx) {
    const { id } = ctx.params;

    const user = await userHandlers.getUser(ctx, id, { password: 0, token: 0, __v: 0 });

    ctx.body = user;
}

module.exports = { signup, login, get };