/* global jest, describe, test, expect */
const httpStatus = require('http-status-codes');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const loginUser = require('../../../src/user/handlers/login-user');
const { login, properties } = require('../../../helpers').user;

jest.mock('../../../src/user/user.model');

describe('login-user', () => {
    describe('loginUser', () => {
        test('should login to the application', async () => {
            const ctx = createMockContext();

            const result = await loginUser(ctx, login.email, login.password);

            expect(Object.keys(result)).toEqual(expect.arrayContaining(properties));
            expect(result).not.toHaveProperty('password');
        });

        test('should invalid the email', async () => {
            const ctx = createMockContext();

            try {
                await loginUser(ctx, null);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should invalid the password', async () => {
            const ctx = createMockContext();

            try {
                await loginUser(ctx, login.email, '999999');
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});
