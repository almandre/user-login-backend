/* global jest, describe, test, expect */
const { createMockContext } = require('@shopify/jest-koa-mocks');

const userMiddleware = require('../../../src/user/middleware');
const { user } = require('../../../helpers');

describe('user.middleware', () => {
    const next = jest.fn().mockName('next');

    describe('generate-token', () => {
        test('should generate user token successfully', async () => {
            let ctx = createMockContext({
                session: {},
                customProperties: {
                    body: { ...user.data },
                    set: jest.fn((key, value) => {
                        ctx = { header: { [key]: value } };
                    })
                },
            });

            await userMiddleware.generateToken(ctx, next);

            expect(ctx.header['Authorization']).toBeTruthy();
        });
    });
});
