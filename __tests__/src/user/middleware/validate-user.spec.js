/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const userMiddleware = require('../../../../src/user/middleware');
const { ctx, next } = require('../../helpers/index');

const user = require('../payloads/user.json');

describe('validate-user', () => {
    afterEach(() => {
        ctx.mockRestore();
        next.mockRestore();
    });

    describe('validateUser', () => {
        beforeEach(() => {
            ctx.request = {
                body: { ...user }
            };
        });

        test('should validate user successfully', async () => {
            await userMiddleware.validateUser(ctx, next);
            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should require the user name', async () => {
            delete ctx.request.body.name;

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"name" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user email', async () => {
            delete ctx.request.body.email;

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user password', async () => {
            delete ctx.request.body.password;

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"password" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user phones', async () => {
            delete ctx.request.body.phones;

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"phones" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user zip code', async () => {
            delete ctx.request.body.zip_code;

            try {
                await userMiddleware.validateUser(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"zip_code" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});