const httpStatus = require('http-status-codes');

const userHandlers = require('./handlers');
const geolocationService = require('../services/google/geolocation');

/**
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 */
async function signup(ctx) {
    const req = ctx.request.body;

    const geolocation = await geolocationService.geolocate();

    if (geolocation) {
        req.geolocation = geolocation;
    }

    const user = await userHandlers.signupUser(ctx, req);

    ctx.body = user;

    ctx.status = httpStatus.CREATED;
}

/**
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 */
async function login(ctx) {
    const req = ctx.request.body;
    const user = await userHandlers.loginUser(ctx, req.email, req.password);

    ctx.body = user;
}

/**
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 */
async function get(ctx) {
    const { id } = ctx.params;

    const user = await userHandlers.getUser(ctx, id, { password: 0, token: 0, __v: 0 });

    ctx.body = user;
}

/**
 *
 * @param {import('koa-router').RouterContext} ctx Koa Router Context
 */
async function deleteUser(ctx) {
    const { id } = ctx.params;

    await userHandlers.deleteUser(ctx, id);

    ctx.status = httpStatus.NO_CONTENT;
}

/**
 *
 * @param {import('koa-router').RouterContext} ctx
 */
async function logout(ctx) {
    ctx.session = null;

    ctx.status = httpStatus.NO_CONTENT;
}

module.exports = {
    signup,
    login,
    get,
    deleteUser,
    logout
};
