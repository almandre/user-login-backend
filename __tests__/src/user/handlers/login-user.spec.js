/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const loginUser = require('../../../../src/user/handlers/login-user');

const userLogin = require('../payloads/userLogin.json');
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

describe('login-user', () => {
    beforeEach(() => {
        mockCtx.mockRestore();
    });

    describe('loginUser', () => {
        test('should login to the application', async () => {
            const result = await loginUser(mockCtx, userLogin.email, userLogin.password);

            expect(mockCtx.set).toHaveBeenCalledTimes(1);
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(typeof mockCtx.response.header['Auth-Token']).toBe('string');

            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).not.toEqual(expect.arrayContaining(userSecurityElements));
        });

        test('should invalid the email', async () => {
            try {
                await loginUser(mockCtx, null);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should invalid the password', async () => {
            try {
                await loginUser(mockCtx, userLogin.email, '999999');
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });
    });
});