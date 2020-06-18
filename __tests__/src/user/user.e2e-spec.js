/* eslint-disable no-underscore-dangle */
/* eslint-disable no-undef */
const supertest = require('supertest');
const httpStatus = require('http-status-codes');
const mongoose = require('mongoose');
const guid = require('guid');
const moment = require('moment');

const app = require('../../../src/app');
const User = require('../../../src/user/user.model');

const request = supertest.agent(app.server);

const dummyUser = {
    nome: 'User 1',
    email: 'user1@xpto.com',
    senha: '123456',
    telefones: [
        {
            numero: 123456789,
            ddd: 11
        }
    ],
    CEP: '12345-678'
};

const formatError = (message) => ({ mensagem: message });

describe('Users', () => {
    let dummyUserId;
    let dummyUserToken;
    let dummyUserResponse;

    beforeAll(() => {
        dummyUserResponse = { ...dummyUser };
        delete dummyUserResponse.senha;
    });

    afterAll(async (done) => {
        await User.deleteOne({ _id: dummyUserId }).exec();

        mongoose.connection.close();
        app.server.close();

        done();
    });

    describe('POST /users/signup', () => {
        it('should signup a new user', (done) => {
            request
                .post('/users/signup')
                .send(dummyUser)
                .end((err, res) => {
                    expect(res.status).toBe(httpStatus.CREATED);
                    expect(res.header['content-type']).toBe('application/json; charset=utf-8');

                    const user = JSON.parse(res.text);
                    expect(user).toHaveProperty('_id');
                    expect(user).toHaveProperty('token');
                    expect(user).toHaveProperty('data_criacao');
                    expect(user).toHaveProperty('ultimo_login');
                    expect(typeof user.data_criacao).toBe('number');
                    expect(typeof user.ultimo_login).toBe('number');
                    expect(user).not.toHaveProperty('senha');
                    expect(user).toMatchObject(dummyUserResponse);

                    done();
                });
        });

        it('should check an existing email sign up', async () => {
            await request
                .post('/users/signup')
                .send(dummyUser)
                .expect(httpStatus.NOT_FOUND)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('E-mail já existente'));
        });

        it('should require the user name', async () => {
            const inputData = { ...dummyUser };
            delete inputData.nome;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Nome não informado'));
        });

        it('should require the user email', async () => {
            const inputData = { ...dummyUser };
            delete inputData.email;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('E-mail não informado'));
        });

        it('should require the user password', async () => {
            const inputData = { ...dummyUser };
            delete inputData.senha;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Senha não informado'));
        });

        it('should require the user telephone', async () => {
            const inputData = { ...dummyUser };
            delete inputData.telefones;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Telefone não informado'));
        });

        it('should require the user CEP', async () => {
            const inputData = { ...dummyUser };
            delete inputData.CEP;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('CEP não informado'));
        });
    });

    describe('POST /users/signin', () => {
        it('should signin the user', (done) => {
            request
                .post('/users/signin')
                .send({ email: dummyUser.email, senha: dummyUser.senha })
                .end((err, res) => {
                    expect(res.status).toBe(httpStatus.OK);
                    expect(res.header['content-type']).toBe('application/json; charset=utf-8');

                    const user = JSON.parse(res.text);
                    expect(user).toHaveProperty('_id');
                    expect(user).toHaveProperty('token');
                    expect(user).toHaveProperty('data_criacao');
                    expect(user).toHaveProperty('ultimo_login');
                    expect(typeof user.data_criacao).toBe('number');
                    expect(typeof user.ultimo_login).toBe('number');
                    expect(user).not.toHaveProperty('senha');
                    expect(user).toMatchObject(dummyUserResponse);
                    expect(user.ultimo_login).not.toBe(user.data_criacao);

                    done();
                });
        });

        it('should require the user email', async () => {
            await request
                .post('/users/signin')
                .send({ senha: dummyUser.senha })
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('E-mail não informado'));
        });

        it('should invalid the email', async () => {
            await request
                .post('/users/signin')
                .send({ email: 'Invalid email', senha: dummyUser.senha })
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Usuário e/ou senha inválidos'));
        });

        it('should require the user password', async () => {
            await request
                .post('/users/signin')
                .send({ email: dummyUser.email })
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Senha não informado'));
        });

        it('should invalid the password', async () => {
            await request
                .post('/users/signin')
                .send({ email: dummyUser.email, senha: 'Invalid password' })
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Usuário e/ou senha inválidos'));
        });
    });

    describe('GET /users/:id', () => {
        beforeAll(async () => {
            const user = await User.findOne({ email: dummyUser.email });
            dummyUserId = user._id;
            dummyUserToken = user.token;
        });

        it('should get the user data', async (done) => {
            request
                .get(`/users/${dummyUserId}`)
                .set('token', dummyUserToken)
                .end((err, res) => {
                    expect(res.status).toBe(httpStatus.OK);
                    expect(res.header['content-type']).toBe('application/json; charset=utf-8');

                    const user = JSON.parse(res.text);
                    expect(user).toHaveProperty('_id');
                    expect(user).toHaveProperty('token');
                    expect(user).toHaveProperty('data_criacao');
                    expect(user).toHaveProperty('ultimo_login');
                    expect(typeof user.data_criacao).toBe('number');
                    expect(typeof user.ultimo_login).toBe('number');
                    expect(user).not.toHaveProperty('senha');
                    expect(user).toMatchObject(dummyUserResponse);

                    done();
                });
        });

        it('should invalid user id', async () => {
            await request
                .get('/users/0')
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Invalid id'));
        });

        it('should not find any token', async () => {
            await request
                .get(`/users/${dummyUserId}`)
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Não autorizado'));
        });

        it('should not find any user', async () => {
            await request
                .get(`/users/${mongoose.Types.ObjectId()}`)
                .set('token', dummyUserToken)
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Não autorizado'));
        });

        it('should invalid the user token', async () => {
            await request
                .get(`/users/${dummyUserId}`)
                .set('token', guid.raw())
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Não autorizado'));
        });

        it('should expire the user token', async () => {
            const lastLogin = moment();
            lastLogin.subtract(30, 'minutes');

            const conditions = { _id: dummyUserId };
            const doc = { $set: { ultimo_login: lastLogin.valueOf() } };

            await User.updateOne(conditions, doc);

            await request
                .get(`/users/${dummyUserId}`)
                .set('token', dummyUserToken)
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Sessão inválida'));
        });
    });

    describe('POST /inexisting', () => {
        it('should not find any resource', async () => {
            await request
                .post('/inexisting-resource')
                .send({})
                .expect(httpStatus.NOT_FOUND)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Not Found'));
        });
    });
});