const mongoose = require('mongoose');
const guid = require('guid');
const moment = require('moment');

const { Schema } = mongoose;

const signupDate = moment().valueOf();

const UserSchema = new Schema({
    id: { type: Schema.Types.ObjectId },
    nome: { type: String },
    email: { type: String },
    senha: { type: String },
    telefones: [{
        numero: { type: Number },
        ddd: { type: Number }
    }],
    CEP: { type: String },
    token: { type: String, default: guid.raw() },
    data_criacao: { type: Number, default: signupDate },
    data_atualizacao: { type: Number },
    ultimo_login: { type: Number, default: signupDate }
});

module.exports = mongoose.model('User', UserSchema);