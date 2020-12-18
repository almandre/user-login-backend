/* global jest, describe, test, expect */
const httpStatus = require('http-status-codes');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const signupUser = require('../../../src/user/handlers/signup-user');
const { user } = require('../../../helpers');

jest.mock('../../../src/user/user.model');

describe('signup-user', () => {
    describe('signupUser', () => {
        test('should signup a new user', async () => {
            const ctx = createMockContext();

            const newUser = { ...user.data };
            newUser.email = 'newuser@xpto.com';

            const result = await signupUser(ctx, newUser);

            expect(Object.keys(result)).toEqual(expect.arrayContaining(user.properties));
            expect(result).not.toHaveProperty('password');
        });

        test('should check an existing email sign up', async () => {
            const ctx = createMockContext();

            try {
                await signupUser(ctx, user.data);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNPROCESSABLE_ENTITY);
                expect(err.message).toBe('Email already exists');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});
