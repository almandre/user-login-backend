/* global jest, describe, test, expect */
const httpStatus = require('http-status-codes');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const getUser = require('../../../src/user/handlers/get-user');
const { user } = require('../../../helpers');

jest.mock('../../../src/user/user.model');

describe('get-users', () => {
    const userId = '5ef227e1013dce25987dcb6a';

    describe('getUser', () => {
        test('should get the user data', async () => {
            const ctx = createMockContext();

            const projection = { password: 0, __v: 0 };

            const result = await getUser(ctx, userId, projection);

            expect(Object.keys(result)).toEqual(expect.arrayContaining(user.properties));
            expect(result).not.toHaveProperty('password');
        });

        test('should get the user data with no projection', async () => {
            const ctx = createMockContext();

            const result = await getUser(ctx, userId);

            expect(Object.keys(result)).toEqual(expect.arrayContaining(user.properties));
            expect(result).toHaveProperty('password');
        });

        test('should not find any user', async () => {
            const ctx = createMockContext();

            try {
                await getUser(ctx, null);
            } catch (err) {
                expect(err.status).toBe(httpStatus.NOT_FOUND);
                expect(err.message).toBe('User not found');
            }

            expect(ctx.throw).toHaveBeenCalled();
        });
    });
});
