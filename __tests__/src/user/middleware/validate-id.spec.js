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
            const ctx = createMockContext({
                customProperties: {
                    params: {
                        id: Types.ObjectId()
                    }
                }
            });

            userMiddleware.validateId(ctx, next);

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should invalid user id', async () => {
            const ctx = createMockContext({
                customProperties: {
                    params: {
                        id: '0'
                    }
                }
            });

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
