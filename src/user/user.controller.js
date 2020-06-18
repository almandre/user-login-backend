const httpStatus = require('http-status-codes');
const guid = require('guid');
const moment = require('moment');
const bcrypt = require('bcrypt');

const User = require('./user.model');
const commons = require('../commons');

const maximumSessionTime = 30;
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

function validateSessionTime(ctx, lastLoginTimestamp) {
    const lastLoginDate = moment(lastLoginTimestamp);
    const durationInMinutes = moment().diff(lastLoginDate, 'm');

    if (durationInMinutes >= maximumSessionTime) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Sessão inválida');
    }
}

async function signup(ctx) {
    const req = { ...ctx.request.body };

    await validate(ctx, req);

    req.senha = await bcrypt.hash(req.senha, saltRounds);

    const res = { ...await new User(req).save() };

    // eslint-disable-next-line no-underscore-dangle
    const user = res._doc;
    delete user.senha;

    ctx.status = httpStatus.CREATED;
    ctx.body = user;
}

async function signin(ctx) {
    const req = ctx.request.body;

    if (!req.email) {
        ctx.throw(httpStatus.BAD_REQUEST, 'E-mail não informado');
    }

    if (!req.senha) {
        ctx.throw(httpStatus.BAD_REQUEST, 'Senha não informado');
    }

    const res = await User.findOne({ email: req.email });

    if (!res) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Usuário e/ou senha inválidos');
    }

    const isValid = await bcrypt.compare(req.senha, res.senha);

    if (!isValid) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Usuário e/ou senha inválidos');
    }

    res.token = guid.raw();
    res.ultimo_login = moment().valueOf();

    await res.save();

    // eslint-disable-next-line no-underscore-dangle
    const user = res._doc;
    delete user.senha;

    ctx.body = user;
}

async function getUser(ctx) {
    const { token } = ctx.request.header;
    const userId = ctx.params.id;

    commons.db.validateId(ctx, userId);

    if (!token) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Não autorizado');
    }

    const res = await User.findOne({ _id: userId });

    if (!res) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Não autorizado');
    }

    // eslint-disable-next-line no-underscore-dangle
    const user = res._doc;
    delete user.senha;

    if (user.token !== token) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Não autorizado');
    }

    validateSessionTime(ctx, res.ultimo_login);

    ctx.body = res;
}

module.exports = {
    signup,
    signin,
    getUser
};