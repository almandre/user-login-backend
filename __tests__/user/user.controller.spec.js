/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const userController = require('../../src/user/user.controller');
const { geolocationAPI } = require('../../src/third-party/google');

const user = require('./payloads/user.json');
const userLogin = require('./payloads/userLogin.json');
const userId = require('./payloads/userId.json');
const userElements = require('./payloads/userElements.json');

jest.mock('../../src/user/user.model');

describe('user.controller', () => {
    describe('signup', () => {
        let geolocate;

        beforeEach(() => {
            geolocate = jest
                .spyOn(geolocationAPI, 'geolocate')
                .mockReturnValue(null)
                .mockName('geolocate');
        });

        afterEach(() => {
            geolocate.mockRestore();
        });

        test('should signup a new user', async () => {
            const ctx = createMockContext({
                requestBody: {
                    ...user
                }
            });

            await userController.signup(ctx);

            expect(geolocate).toHaveBeenCalledTimes(1);
            expect(ctx.status).toBe(httpStatus.CREATED);

            expect(Object.keys(ctx.body)).toEqual(expect.arrayContaining(userElements));
        });
    });

    describe('login', () => {
        test('should login to the application', async () => {
            const ctx = createMockContext({
                requestBody: {
                    ...userLogin
                }
            });

            await userController.login(ctx);

            expect(Object.keys(ctx.body)).toEqual(expect.arrayContaining(userElements));
        });
    });

    describe('get', () => {
        test('should get the user data', async () => {
            const ctx = createMockContext({
                customProperties: {
                    params: {
                        id: userId
                    }
                }
            });

            await userController.get(ctx);

            expect(Object.keys(ctx.body)).toEqual(expect.arrayContaining(userElements));
        });
    });

    describe('deleteUser', () => {
        test('should delete the user', async () => {
            const id = '5fd6c44ad1c1a12e888c2699';

            const ctx = createMockContext({
                customProperties: {
                    params: {
                        id
                    }
                }
            });

            await userController.deleteUser(ctx);

            expect(ctx.status).toBe(httpStatus.NO_CONTENT);
        });
    });

    describe('logout', () => {
        test('should logout the user', async () => {
            const ctx = createMockContext({
                session: {
                    user: {
                        id: userId,
                        name: user.name,
                        token: 'user-token'
                    }
                }
            });

            await userController.logout(ctx);

            expect(ctx.session).toBe(null);
            expect(ctx.status).toBe(httpStatus.NO_CONTENT);
        });
    });
});
