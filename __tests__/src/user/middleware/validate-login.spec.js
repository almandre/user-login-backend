/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const userMiddleware = require('../../../../src/user/middleware');
const { ctx, next } = require('../../helpers/index');

const userLogin = require('../payloads/userLogin.json');

describe('validate-login', () => {
    afterEach(() => {
        ctx.mockRestore();
        next.mockRestore();
    });

    describe('validateLogin', () => {
        beforeEach(() => {
            ctx.request = { body: { ...userLogin } };
        });

        test('should validate login user login successfully', async () => {
            await userMiddleware.validateLogin(ctx, next);

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should require the user email', async () => {
            delete ctx.request.body.email;

            try {
                await userMiddleware.validateLogin(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" is required');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user password', async () => {
            delete ctx.request.body.password;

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