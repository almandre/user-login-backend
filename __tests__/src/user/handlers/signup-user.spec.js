/* global jest, describe, test, expect */
const httpStatus = require('http-status-codes');
const { createMockContext } = require('@shopify/jest-koa-mocks');

const signupUser = require('../../../../src/user/handlers/signup-user');

const user = require('../payloads/user.json');
const userElements = require('../payloads/userElements.json');
const userSecurityElements = require('../payloads/userSecurityElements.json');

jest.mock('../../../../src/user/user.model');

describe('signup-user', () => {
    describe('signupUser', () => {
        test('should signup a new user', async () => {
            const ctx = createMockContext();

            const newUser = { ...user };
            newUser.email = 'newuser@xpto.com';

            const result = await signupUser(ctx, newUser);

            expect(ctx.response.header).toHaveProperty('auth-token');
            expect(typeof ctx.response.header['auth-token']).toBe('string');
            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).not.toEqual(expect.arrayContaining(userSecurityElements));
        });

        test('should check an existing email sign up', async () => {
            const ctx = createMockContext();

            try {
                await signupUser(ctx, user);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNPROCESSABLE_ENTITY);
                expect(err.message).toBe('Email already exists');
            }

            expect(ctx.throw).toHaveBeenCalledTimes(1);
        });
    });
});