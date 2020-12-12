/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');

const userMiddleware = require('../../../../src/user/middleware');
const { ctx, next } = require('../../helpers/index');

describe('validate-id', () => {
    afterEach(() => {
        ctx.mockRestore();
        next.mockRestore();
    });

    describe('validateId', () => {
        test('should validate user id successfully', async () => {
            ctx.params = { id: `${Types.ObjectId()}` };

            userMiddleware.validateId(ctx, next);

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should invalid user id', async () => {
            ctx.params = { id: `${0}` };

            try {
                await userMiddleware.validateId(ctx, next);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('Invalid id');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});