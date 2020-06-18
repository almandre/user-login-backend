const httpStatus = require('http-status-codes');
const guid = require('guid');
const moment = require('moment');
const bcrypt = require('bcrypt');

const User = require('../user.model');
const baseHandler = require('./base.handler');

async function handler(ctx) {
    const req = ctx.request.body;

    if (!req.email) {
        ctx.throw(httpStatus.BAD_REQUEST, 'E-mail não informado');
    }

    if (!req.senha) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Senha não informado');
    }

    const user = await User.findOne({ email: req.email });

    if (!user) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Usuário e/ou senha inválidos');
    }

    const isValid = await bcrypt.compare(req.senha, user.senha);

    if (!isValid) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Usuário e/ou senha inválidos');
    }

    user.token = guid.raw();
    user.ultimo_login = moment().valueOf();

    await user.save();

    ctx.body = baseHandler.removePassword(user);
}

module.exports = { handler };