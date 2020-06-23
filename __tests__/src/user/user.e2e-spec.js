/* eslint-disable no-underscore-dangle */
/* eslint-disable no-undef */
const supertest = require('supertest');
const httpStatus = require('http-status-codes');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

const app = require('../../../src/app');
const User = require('../../../src/user/user.model');

const request = supertest.agent(app.server);

dotenv.config();

const secret = process.env.JWT_SECRET;
const expiresIn = process.env.JWT_EXPIRESIN;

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

const invalidToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRlX2NyZWF0ZWQiOjE1OTI5MjgxNTE2NjUsImxhc3RfbG9naW4iOjE1OTI5NDMwMTcyODksIl9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YSIsImVtYWlsIjoidGVzdEB4cHRvLmNvbSIsIm5hbWUiOiJUZXN0IiwicGFzc3dvcmQiOiIkMmIkMTAkRGNUa1phT2MyQ2l1YkkweWExeEZsTy5sZWYxU0hHNm9aNkVmSUFlallaY0szLmNlOGJyZkciLCJwaG9uZXMiOlt7Il9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YiIsIm51bWJlciI6MTIzNDEyMzQ1LCJhcmVhX2NvZGUiOjExfV0sInppcF9jb2RlIjoiMTIzNDUtMTIzIiwiaWF0IjoxNTkyOTQzMDE3fQ.Ownt6-ZyvIjPe6qC_P-kALywCbU2UVaJR9_-eUFQs0c';
const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRlX2NyZWF0ZWQiOjE1OTI5MjgxNTE2NjUsImxhc3RfbG9naW4iOjE1OTI5MjgyNDc1NTcsIl9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YSIsImVtYWlsIjoidGVzdEB4cHRvLmNvbSIsIm5hbWUiOiJUZXN0IiwicGFzc3dvcmQiOiIkMmIkMTAkRGNUa1phT2MyQ2l1YkkweWExeEZsTy5sZWYxU0hHNm9aNkVmSUFlallaY0szLmNlOGJyZkciLCJwaG9uZXMiOlt7Il9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YiIsIm51bWJlciI6MTIzNDEyMzQ1LCJhcmVhX2NvZGUiOjExfV0sInppcF9jb2RlIjoiMTIzNDUtMTIzIiwiaWF0IjoxNTkyOTI4MjQ3LCJleHAiOjE1OTI5MjgyNDd9.qdH5_UmS3c8pOluYq5T9WgakVgRbRMwO-9Pv6v0kUzw';

const formatError = (message) => ({ mensagem: message });

describe('Users', () => {
    let dummyUserId;
    let dummyUserToken;
    let dummyUserResponse;
    let dummyOldUserToken;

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

        it('should require the user name', async () => {
            const inputData = { ...dummyUser };
            delete inputData.name;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('"name" is required'));
        });

        it('should require the user email', async () => {
            const inputData = { ...dummyUser };
            delete inputData.email;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('"email" is required'));
        });

        it('should require the user password', async () => {
            const inputData = { ...dummyUser };
            delete inputData.password;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('"password" is required'));
        });

        it('should require the user telephone', async () => {
            const inputData = { ...dummyUser };
            delete inputData.phones;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('"phones" is required'));
        });

        it('should require the user zip code', async () => {
            const inputData = { ...dummyUser };
            delete inputData.zip_code;

            await request
                .post('/users/signup')
                .send(inputData)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('"zip_code" is required'));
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

        it('should require the user email', async () => {
            await request
                .post('/users/login')
                .send({ password: dummyUser.password })
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('"email" is required'));
        });

        it('should invalid the email', async () => {
            await request
                .post('/users/login')
                .send({ email: 'Invalid email', password: dummyUser.password })
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Invalid user or password'));
        });

        it('should require the user password', async () => {
            await request
                .post('/users/login')
                .send({ email: dummyUser.email })
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('"email" missing required peer "password"'));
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

            const doc = { ...user._doc };
            dummyOldUserToken = jwt.sign(doc, secret, { expiresIn });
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

        it('should not find any token', async () => {
            await request
                .get(`/users/${dummyUserId}`)
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('jwt must be provided'));
        });

        it('should invalid malformed token', async () => {
            await request
                .get(`/users/${dummyUserId}`)
                .set('Auth-Token', 'wrong-token')
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('jwt malformed'));
        });

        it('should expire the user token', async () => {
            await request
                .get(`/users/${dummyUserId}`)
                .set('Auth-Token', expiredToken)
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Invalid Session'));
        });

        it('should unrecognized the decoded token user', async () => {
            await request
                .get(`/users/${dummyUserId}`)
                .set('Auth-Token', invalidToken)
                .expect(httpStatus.UNAUTHORIZED)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Access not allowed'));
        });

        it('should invalid old token', async () => {
            await request
                .get(`/users/${dummyUserId}`)
                .set('Auth-Token', dummyOldUserToken)
                .expect(httpStatus.CONFLICT)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Access not allowed'));
        });

        it('should invalid the user id', async () => {
            await request
                .get('/users/0')
                .set('Auth-Token', dummyUserToken)
                .expect(httpStatus.BAD_REQUEST)
                .expect('Content-Type', 'application/json; charset=utf-8')
                .expect(formatError('Invalid id'));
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