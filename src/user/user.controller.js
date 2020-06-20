const Joi = require('@hapi/joi');
const httpStatus = require('http-status-codes');

const signupHandler = require('./handlers/signup.handler');
const loginHandler = require('./handlers/login.handler');
const getUserHandler = require('./handlers/get-user.handler');

const schema = Joi.object({
    name: Joi.string().trim(),
    email: Joi.string().trim().required(),
    password: Joi.string(),
    phones: Joi.array(),
    zip_code: Joi.string().trim()
}).with('email', 'password');

async function signup(ctx) {
    const req = ctx.request.body;

    await schema.validateAsync(req, { presence: 'required' });

    const user = await signupHandler.exec(ctx, req);

    ctx.body = user;

    ctx.status = httpStatus.CREATED;
}

async function login(ctx) {
    const req = ctx.request.body;

    await schema.validateAsync(req);

    const user = await loginHandler.exec(ctx, req);

    ctx.body = user;
}

async function getUser(ctx) {
    const { id } = ctx.params;
    const { token } = ctx.request.header;

    getUserHandler.validate(ctx, id, token);

    const user = await getUserHandler.exec(ctx, id, token);

    ctx.body = user;
}

module.exports = { signup, login, getUser };