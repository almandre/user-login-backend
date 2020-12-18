/* global jest, describe, test, expect, beforeEach */
const { createMockContext } = require('@shopify/jest-koa-mocks');

const { token, config } = require('../../../src/commons');
const userMiddleware = require('../../../src/user/middleware');
const { user } = require('../../../helpers');

const secret = config.JWT.SECRET;

describe('user.middleware', () => {
    const next = jest.fn().mockName('next');

    const userToken = token.generate(user.data, secret);

    beforeEach(() => {
        next.mockRestore();
    });

    describe('authenticate', () => {
        test('should authenticate user successfully', async () => {
            const ctx = createMockContext({
                headers: {
                    authorization: userToken
                },
                session: {
                    user: {
                        token: userToken
                    }
                }
            });

            await userMiddleware.authenticate(ctx, next);

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should invalid unauthenticated user', async () => {
            const ctx = createMockContext({
                headers: {
                    authorization: userToken
                },
                session: {

                }
            });

            await userMiddleware.authenticate(ctx, next);

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should invalid old token', async () => {
            const ctx = createMockContext({
                headers: {
                    authorization: userToken
                },
                session: {
                    user: {
                        token: 'Bearer new-token'
                    }
                }
            });

            await userMiddleware.authenticate(ctx, next);

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should expire the user token', async () => {
            const expiredToken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRlX2NyZWF0ZWQiOjE1OTI5MjgxNTE2NjUsImxhc3RfbG9naW4iOjE1OTI5MjgyNDc1NTcsIl9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YSIsImVtYWlsIjoidGVzdEB4cHRvLmNvbSIsIm5hbWUiOiJUZXN0IiwicGFzc3dvcmQiOiIkMmIkMTAkRGNUa1phT2MyQ2l1YkkweWExeEZsTy5sZWYxU0hHNm9aNkVmSUFlallaY0szLmNlOGJyZkciLCJwaG9uZXMiOlt7Il9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YiIsIm51bWJlciI6MTIzNDEyMzQ1LCJhcmVhX2NvZGUiOjExfV0sInppcF9jb2RlIjoiMTIzNDUtMTIzIiwiaWF0IjoxNTkyOTI4MjQ3LCJleHAiOjE1OTI5MjgyNDd9.qdH5_UmS3c8pOluYq5T9WgakVgRbRMwO-9Pv6v0kUzw';

            const ctx = createMockContext({
                headers: {
                    authorization: expiredToken
                }
            });

            await userMiddleware.authenticate(ctx, next);

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });

        test('should invalid malformed token', async () => {
            const ctx = createMockContext({
                headers: {
                    authorization: 'Bearer wrong-token'
                }
            });

            await userMiddleware.authenticate(ctx, next);

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});
