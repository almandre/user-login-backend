const httpStatus = require('http-status-codes');
const bcrypt = require('bcrypt');

const User = require('../user.model');
const baseHandler = require('./base.handler');

const saltRounds = 10;

async function validate(ctx, user) {
    if (!user.nome) ctx.throw(httpStatus.BAD_REQUEST, 'Nome não informado');
    if (!user.email) ctx.throw(httpStatus.BAD_REQUEST, 'E-mail não informado');
    if (!user.senha) ctx.throw(httpStatus.BAD_REQUEST, 'Senha não informado');
    if (!user.telefones) ctx.throw(httpStatus.BAD_REQUEST, 'Telefone não informado');
    if (!user.CEP) ctx.throw(httpStatus.BAD_REQUEST, 'CEP não informado');

    const foundUser = await User.findOne({ email: user.email });

    if (foundUser) {
        ctx.throw(httpStatus.NOT_FOUND, 'E-mail já existente');
    }
}

async function handler(ctx) {
    const req = { ...ctx.request.body };

    await validate(ctx, req);

    req.senha = await bcrypt.hash(req.senha, saltRounds);

    const user = await new User(req).save();

    ctx.status = httpStatus.CREATED;

    ctx.body = baseHandler.removePassword(user);
}

module.exports = { handler };