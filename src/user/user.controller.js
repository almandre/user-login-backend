const httpStatus = require('http-status-codes');
const guid = require('guid');
const moment = require('moment');

const User = require('./user.model');
const commons = require('../commons');

const maximumSessionTime = 30;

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

function transform(model) {
    return {
        // eslint-disable-next-line no-underscore-dangle
        id: model._id,
        nome: model.nome,
        email: model.email,
        senha: model.senha,
        telefones: model.telefones,
        CEP: model.CEP,
        token: model.token,
        data_criacao: model.data_criacao,
        data_atualizacao: model.data_atualizacao,
        ultimo_login: model.ultimo_login,
    };
}

function validateSessionTime(ctx, lastLoginTimestamp) {
    const lastLoginDate = moment(lastLoginTimestamp);
    const durationInMinutes = moment().diff(lastLoginDate, 'm');

    if (durationInMinutes >= maximumSessionTime) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Sessão inválida');
    }
}

async function signup(ctx) {
    const req = ctx.request.body;

    await validate(ctx, req);

    const user = await new User(req).save();

    ctx.status = httpStatus.CREATED;
    ctx.body = transform(user);
}

async function signin(ctx) {
    const req = ctx.request.body;

    const user = await User.findOne({ email: req.email, senha: req.senha });

    if (!user) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Usuário e/ou senha inválidos');
    }

    // eslint-disable-next-line no-underscore-dangle
    const conditions = { _id: user._id };
    const doc = {
        $set: {
            token: guid.raw(),
            ultimo_login: moment().valueOf()
        }
    };

    await User.updateOne(conditions, doc);

    ctx.body = transform(user);
}

async function getUser(ctx) {
    const { token } = ctx.request.header;
    const userId = ctx.params.id;

    commons.db.validateId(ctx, userId);

    if (!token) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Não autorizado');
    }

    const user = await User.findOne({ _id: userId });

    if (!user) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Não autorizado');
    }

    if (user.token !== token) {
        ctx.throw(httpStatus.UNAUTHORIZED, 'Não autorizado');
    }

    validateSessionTime(ctx, user.ultimo_login);

    ctx.body = transform(user);
}

module.exports = {
    signup,
    signin,
    getUser
};