/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const loginUser = require('../../../../src/user/handlers/login-user');
const { ctx } = require('../../helpers/index');

const userLogin = require('../payloads/userLogin.json');
const userElements = require('../payloads/userElements.json');
const userSecurityElements = require('../payloads/userSecurityElements.json');

jest.mock('../../../../src/user/user.model');

describe('login-user', () => {
    beforeEach(() => {
        ctx.mockRestore();
    });

    describe('loginUser', () => {
        test('should login to the application', async () => {
            const result = await loginUser(ctx, userLogin.email, userLogin.password);

            expect(ctx.set).toHaveBeenCalledTimes(1);
            expect(ctx.response.header).toHaveProperty('Auth-Token');
            expect(typeof ctx.response.header['Auth-Token']).toBe('string');

            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).not.toEqual(expect.arrayContaining(userSecurityElements));
        });

        test('should invalid the email', async () => {
            try {
                await loginUser(ctx, null);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should invalid the password', async () => {
            try {
                await loginUser(ctx, userLogin.email, '999999');
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});