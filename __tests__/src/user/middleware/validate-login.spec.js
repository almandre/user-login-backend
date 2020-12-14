/* global jest, describe, test, expect, beforeEach, afterEach */
const httpStatus = require('http-status-codes');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const userMiddleware = require('../../../../src/user/middleware');

const userLogin = require('../payloads/userLogin.json');

describe('validate-login', () => {
    const next = jest.fn().mockName('next');

    afterEach(() => {
        next.mockRestore();
    });

    describe('validateLogin', () => {
        const options = {};

        beforeEach(() => {
            options.requestBody = { ...userLogin };
        });

        test('should validate login user login successfully', async () => {
            const ctx = createMockContext(options);

            await userMiddleware.validateLogin(ctx, next);

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should require the user email', async () => {
            delete options.requestBody.email;

            const ctx = createMockContext(options);

            try {
                await userMiddleware.validateLogin(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user password', async () => {
            delete options.requestBody.password;

            const ctx = createMockContext(options);

            try {
                await userMiddleware.validateLogin(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" missing required peer "password"');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});
