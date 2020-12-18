/* global describe, test, expect, beforeAll, afterAll */
const supertest = require('supertest');
const httpStatus = require('http-status-codes');
const mongoose = require('mongoose');

const app = require('../../src/app');
const User = require('../../src/user/user.model');
const { formatError, contentType, user } = require('../../helpers');

const request = supertest.agent(app.server);

describe('Users', () => {
    let userId;
    let userToken;

    afterAll(async (done) => {
        await User.deleteOne({ _id: userId }).exec();

        mongoose.connection.close();
        app.server.close();

        done();
    });

    describe('POST /users/signup', () => {
        test('should signup a new user', async () => {
            const response = await request
                .post('/users/signup')
                .send(user.data);

            expect(response.status).toBe(httpStatus.CREATED);
            expect(response.header['content-type']).toBe(contentType.default);
            expect(response.header['authorization']).toBeTruthy();

            const data = JSON.parse(response.text);
            expect(Object.keys(data)).toEqual(expect.arrayContaining(user.properties));
        });

        test('should check an existing signed up email', async () => {
            const response = await request
                .post('/users/signup')
                .send(user.data);

            expect(response.status).toBe(httpStatus.UNPROCESSABLE_ENTITY);
            expect(response.header['content-type']).toBe(contentType.default);

            const data = JSON.parse(response.text);
            expect(data).toEqual(formatError('Email already exists'));
        });
    });

    describe('POST /users/login', () => {
        test('should login to the application', async () => {
            const response = await request
                .post('/users/login')
                .send(user.login);

                expect(response.status).toBe(httpStatus.OK);
                expect(response.header['content-type']).toBe(contentType.default);
                expect(response.header['authorization']).toBeTruthy();

                const data = JSON.parse(response.text);
                expect(Object.keys(data)).toEqual(expect.arrayContaining(user.properties));
        });

        test('should invalid the email', async () => {
            const response = await request
                .post('/users/login')
                .send({ email: 'Invalid email', password: user.login.password });

                expect(response.status).toBe(httpStatus.UNAUTHORIZED);
                expect(response.header['content-type']).toBe(contentType.default);

                const data = JSON.parse(response.text);
                expect(data).toEqual(formatError('Invalid user or password'));
        });

        test('should invalid the password', async () => {
            const response = await request
                .post('/users/login')
                .send({ email: user.login.email, password: 'Invalid password' });

                expect(response.status).toBe(httpStatus.UNAUTHORIZED);
                expect(response.header['content-type']).toBe(contentType.default);

                const data = JSON.parse(response.text);
                expect(data).toEqual(formatError('Invalid user or password'));
        });
    });

    describe('GET /users/:id', () => {
        beforeAll(async () => {
            const response = await request
                .post('/users/login')
                .send(user.login);

            userToken = response.header['authorization'];

            const data = JSON.parse(response.text);

            // eslint-disable-next-line no-underscore-dangle
            userId = data._id;
        });

        test('should get the user data', async () => {
            const response = await request
                .get(`/users/${userId}`)
                .set('authorization', userToken);

                expect(response.status).toBe(httpStatus.OK);
                expect(response.header['content-type']).toBe(contentType.default);

                const data = JSON.parse(response.text);
                expect(Object.keys(data)).toEqual(expect.arrayContaining(user.properties));
        });

        test('should not find any user', async () => {
            const response = await request
                .get(`/users/${mongoose.Types.ObjectId()}`)
                .set('authorization', userToken);

                expect(response.status).toBe(httpStatus.NOT_FOUND);
                expect(response.header['content-type']).toBe(contentType.default);

                const data = JSON.parse(response.text);
                expect(data).toEqual(formatError('User not found'));
        });
    });
});
