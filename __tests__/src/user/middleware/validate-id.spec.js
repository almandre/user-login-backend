/* global jest, describe, test, expect, afterEach */
const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const userMiddleware = require('../../../../src/user/middleware');

const next = jest.fn().mockName('next');

describe('validate-id', () => {
    afterEach(() => {
        next.mockRestore();
    });

    describe('validateId', () => {
        test('should validate user id successfully', async () => {
            const options = {
                customProperties: {
                    params: {
                        id: Types.ObjectId()
                    }
                }
            };

            const ctx = createMockContext(options);

            userMiddleware.validateId(ctx, next);

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should invalid user id', async () => {
            const options = { customProperties: { params: { id: '0' } } };

            const ctx = createMockContext(options);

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