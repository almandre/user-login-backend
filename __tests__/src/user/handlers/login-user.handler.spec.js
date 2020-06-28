/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const loginUser = require('../../../../src/user/handlers/login-user.handler');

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

const mockUserEmail = 'user1@xpto.com';
const mockUserPassword = '123456';

const userElements = ['_id', 'name', 'email', 'phones', 'zip_code', 'date_created', 'last_login'];
const securityElements = ['password', 'token'];

describe('login-user.handler', () => {
    beforeEach(() => {
        mockCtx.mockRestore();
    });

    describe('loginUser', () => {
        test('should login to the application', async () => {
            const result = await loginUser(mockCtx, mockUserEmail, mockUserPassword);

            expect(mockCtx.set).toHaveBeenCalledTimes(1);
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(typeof mockCtx.response.header['Auth-Token']).toBe('string');

            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).not.toEqual(expect.arrayContaining(securityElements));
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
                await loginUser(mockCtx, mockUserEmail, '999999');
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });
    });
});