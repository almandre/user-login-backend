/* global describe, test, expect, beforeAll, afterAll */
const supertest = require('supertest');
const httpStatus = require('http-status-codes');
const mongoose = require('mongoose');

const app = require('../../src/app');
const User = require('../../src/user/user.model');

const user = require('./payloads/user.json');
const userElements = require('./payloads/userElements.json');

const request = supertest.agent(app.server);

const formatError = (message) => ({ mensagem: message });
const contentType = 'application/json; charset=utf-8';

describe('Users', () => {
    let userId;
    let userToken;

    afterAll(async (done) => {
        await User.deleteMany({ _id: userId }).exec();

        mongoose.connection.close();
        app.server.close();

        done();
    });

    describe('POST /users/signup', () => {
        test('should signup a new user', async () => {
            const response = await request
                .post('/users/signup')
                .send(user);

            expect(response.status).toBe(httpStatus.CREATED);
            expect(response.header['content-type']).toBe(contentType);
            expect(response.header['authorization']).toBeTruthy();

            const data = JSON.parse(response.text);
            expect(Object.keys(data)).toEqual(expect.arrayContaining(userElements));
        });

        test('should check an existing signed up email', async () => {
            const response = await request
                .post('/users/signup')
                .send(user);

            expect(response.status).toBe(httpStatus.UNPROCESSABLE_ENTITY);
            expect(response.header['content-type']).toBe(contentType);

            const data = JSON.parse(response.text);
            expect(data).toEqual(formatError('Email already exists'));
        });
    });

    describe('POST /users/login', () => {
        test('should login to the application', async () => {
            const response = await request
                .post('/users/login')
                .send({ email: user.email, password: user.password });

                expect(response.status).toBe(httpStatus.OK);
                expect(response.header['content-type']).toBe(contentType);
                expect(response.header['authorization']).toBeTruthy();

                const data = JSON.parse(response.text);
                expect(Object.keys(data)).toEqual(expect.arrayContaining(userElements));
        });

        test('should invalid the email', async () => {
            const response = await request
                .post('/users/login')
                .send({ email: 'Invalid email', password: user.password });

                expect(response.status).toBe(httpStatus.UNAUTHORIZED);
                expect(response.header['content-type']).toBe(contentType);

                const data = JSON.parse(response.text);
                expect(data).toEqual(formatError('Invalid user or password'));
        });

        test('should invalid the password', async () => {
            const response = await request
                .post('/users/login')
                .send({ email: user.email, password: 'Invalid password' });

                expect(response.status).toBe(httpStatus.UNAUTHORIZED);
                expect(response.header['content-type']).toBe(contentType);

                const data = JSON.parse(response.text);
                expect(data).toEqual(formatError('Invalid user or password'));
        });
    });

    describe('GET /users/:id', () => {
        beforeAll(async () => {
            const response = await request
                .post('/users/login')
                .send({ email: user.email, password: user.password });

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
                expect(response.header['content-type']).toBe(contentType);

                const data = JSON.parse(response.text);
                expect(Object.keys(data)).toEqual(expect.arrayContaining(userElements));
        });

        test('should not find any user', async () => {
            const response = await request
                .get(`/users/${mongoose.Types.ObjectId()}`)
                .set('authorization', userToken);

                expect(response.status).toBe(httpStatus.NOT_FOUND);
                expect(response.header['content-type']).toBe(contentType);

                const data = JSON.parse(response.text);
                expect(data).toEqual(formatError('User not found'));
        });
    });
});
