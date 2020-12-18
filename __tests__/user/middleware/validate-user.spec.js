/* global jest, describe, test, expect, beforeEach, afterEach */
const httpStatus = require('http-status-codes');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const userMiddleware = require('../../../src/user/middleware');
const { user } = require('../../../helpers');

describe('validate-user', () => {
    const next = jest.fn().mockName('next');

    afterEach(() => {
        next.mockRestore();
    });

    describe('validateUser', () => {
        const options = {};

        beforeEach(() => {
            options.requestBody = { ...user.data };
        });

        test('should validate user successfully', async () => {
            const ctx = createMockContext(options);

            await userMiddleware.validateUser(ctx, next);

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should require the user name', async () => {
            delete options.requestBody.name;

            const ctx = createMockContext(options);

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"name" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user email', async () => {
            delete options.requestBody.email;

            const ctx = createMockContext(options);

            try {
                await userMiddleware.validateUser(ctx, next);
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
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"password" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user phones', async () => {
            delete options.requestBody.phones;

            const ctx = createMockContext(options);

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"phones" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user zip code', async () => {
            delete options.requestBody.zipCode;

            const ctx = createMockContext(options);

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"zipCode" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});
