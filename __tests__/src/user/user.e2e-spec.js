/* eslint-disable no-underscore-dangle */
/* eslint-disable no-undef */
const supertest = require('supertest');
const httpStatus = require('http-status-codes');
const mongoose = require('mongoose');

const app = require('../../../src/app');
const User = require('../../../src/user/user.model');

const request = supertest.agent(app.server);

const dummyUser = {
    name: 'User 1',
    email: 'user1@xpto.com',
    password: '123456',
    phones: [
        {
            number: 123456789,
            area_code: 11
        }
    ],
    zip_code: '12345-678'
};

const formatError = (message) => ({ mensagem: message });

describe('Users', () => {
    let dummyUserId;
    let dummyUserToken;
    let dummyUserResponse;

    beforeAll(() => {
        dummyUserResponse = { ...dummyUser };
        delete dummyUserResponse.password;
    });

    afterAll(async (done) => {
        await User.deleteMany({ _id: dummyUserId }).exec();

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
                    expect(res.header['auth-token']).toBeTruthy();

                    const user = JSON.parse(res.text);
                    expect(user).toHaveProperty('_id');
                    expect(user).not.toHaveProperty('token');
                    expect(user).toHaveProperty('date_created');
                    expect(user).toHaveProperty('last_login');
                    expect(typeof user.date_created).toBe('number');
                    expect(typeof user.last_login).toBe('number');
                    expect(user).not.toHaveProperty('password');
                    expect(user).toMatchObject(dummyUserResponse);

                    done();
                });
        });

        it('should check an existing email sign up', async () => {
            await request
                .post('/users/signup')
                .send(dummyUser)
                .expect(httpStatus.UNPROCESSABLE_ENTITY)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Email already exists'));
        });
    });

    describe('POST /users/login', () => {
        it('should login to the application', (done) => {
            request
                .post('/users/login')
                .send({ email: dummyUser.email, password: dummyUser.password })
                .end((err, res) => {
                    expect(res.status).toBe(httpStatus.OK);
                    expect(res.header['content-type']).toBe('application/json; charset=utf-8');
                    expect(res.header['auth-token']).toBeTruthy();

                    const user = JSON.parse(res.text);
                    expect(user).toHaveProperty('_id');
                    expect(user).not.toHaveProperty('token');
                    expect(user).toHaveProperty('date_created');
                    expect(user).toHaveProperty('last_login');
                    expect(typeof user.date_created).toBe('number');
                    expect(typeof user.last_login).toBe('number');
                    expect(user).not.toHaveProperty('password');
                    expect(user).toMatchObject(dummyUserResponse);
                    expect(user.last_login).not.toBe(user.date_created);

                    done();
                });
        });

        it('should invalid the email', async () => {
            await request
                .post('/users/login')
                .send({ email: 'Invalid email', password: dummyUser.password })
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Invalid user or password'));
        });

        it('should invalid the password', async () => {
            await request
                .post('/users/login')
                .send({ email: dummyUser.email, password: 'Invalid password' })
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Invalid user or password'));
        });
    });

    describe('GET /users/:id', () => {
        beforeAll(async () => {
            const user = await User.findOne({ email: dummyUser.email }, { password: 0 });
            dummyUserId = user._id;
            dummyUserToken = user.token;
        });

        it('should get the user data', async (done) => {
            request
                .get(`/users/${dummyUserId}`)
                .set('Auth-Token', dummyUserToken)
                .end((err, res) => {
                    expect(res.status).toBe(httpStatus.OK);
                    expect(res.header['content-type']).toBe('application/json; charset=utf-8');

                    const user = JSON.parse(res.text);
                    expect(user).toHaveProperty('_id');
                    expect(user).not.toHaveProperty('token');
                    expect(user).toHaveProperty('date_created');
                    expect(user).toHaveProperty('last_login');
                    expect(typeof user.date_created).toBe('number');
                    expect(typeof user.last_login).toBe('number');
                    expect(user).not.toHaveProperty('password');
                    expect(user).toMatchObject(dummyUserResponse);

                    done();
                });
        });

        it('should not find any user', async () => {
            await request
                .get(`/users/${mongoose.Types.ObjectId()}`)
                .set('Auth-Token', dummyUserToken)
                .expect(httpStatus.NOT_FOUND)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('User not found'));
        });
    });
});