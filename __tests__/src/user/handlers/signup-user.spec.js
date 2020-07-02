/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const signupUser = require('../../../../src/user/handlers/signup-user');

const user = require('../payloads/user.json');
const userElements = require('../payloads/userElements.json');
const userSecurityElements = require('../payloads/userSecurityElements.json');

jest.mock('../../../../src/user/user.model');

const mockCtx = {
    set: jest.fn((key, value) => {
        mockCtx.response = { header: { [key]: value } };
    }).mockName('setAuthToken'),
    throw: jest.fn((status, message) => {
        const err = new Error(message);
        err.status = status;
        throw err;
    }).mockName('throwError'),
    mockRestore: () => {
        mockCtx.params = null;
        mockCtx.request = {
            header: null,
            body: null
        };
        mockCtx.response = null;
        mockCtx.throw.mockRestore();
    }
};

describe('signup-user', () => {
    beforeEach(() => {
        mockCtx.mockRestore();
   });

    describe('signupUser', () => {
        test('should signup a new user', async () => {
            const newUser = { ...user };
            newUser.email = 'newuser@xpto.com';

            const result = await signupUser(mockCtx, newUser);

            expect(mockCtx.set).toHaveBeenCalled();
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(typeof mockCtx.response.header['Auth-Token']).toBe('string');
            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).not.toEqual(expect.arrayContaining(userSecurityElements));
        });

        test('should check an existing email sign up', async () => {
            try {
                await signupUser(mockCtx, user);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNPROCESSABLE_ENTITY);
                expect(err.message).toBe('Email already exists');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });
    });
});