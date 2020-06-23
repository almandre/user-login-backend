/* eslint-disable no-underscore-dangle */
const httpStatus = require('http-status-codes');

const _signup = require('./handlers/signup.handler');
const _login = require('./handlers/login.handler');
const _getUser = require('./handlers/get-user.handler');

async function signup(ctx) {
    const req = ctx.request.body;

    const user = await _signup(ctx, req);

    ctx.body = user;

    ctx.status = httpStatus.CREATED;
}

async function login(ctx) {
    const req = ctx.request.body;

    const user = await _login(ctx, req.email, req.password);

    ctx.body = user;
}

async function getUser(ctx) {
    const { id } = ctx.params;
    const { token } = ctx.request.header;

    const user = await _getUser(ctx, id, token);

    ctx.body = user;
}

module.exports = { signup, login, getUser };