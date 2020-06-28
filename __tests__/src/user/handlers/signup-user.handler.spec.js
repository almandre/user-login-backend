/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const signupUser = require('../../../../src/user/handlers/signup-user.handler');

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

const mockUser = {
    name: 'User 1',
    email: 'user1@xpto.com',
    password: '123456',
    phones: [
        {
            number: 123456789,
            area_code: 11
        }
    ],
    zip_code: '12345-678'
};

const userElements = ['_id', 'name', 'email', 'phones', 'zip_code', 'date_created', 'last_login'];
const securityElements = ['password', 'token'];

describe('signup-user.handler', () => {
    beforeEach(() => {
        mockCtx.mockRestore();
   });

    describe('signupUser', () => {
        test('should signup a new user', async () => {
            const newUser = { ...mockUser };
            newUser.email = 'newuser@xpto.com';

            const result = await signupUser(mockCtx, newUser);

            expect(mockCtx.set).toHaveBeenCalled();
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(typeof mockCtx.response.header['Auth-Token']).toBe('string');
            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).not.toEqual(expect.arrayContaining(securityElements));
        });

        test('should check an existing email sign up', async () => {
            try {
                await signupUser(mockCtx, mockUser);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNPROCESSABLE_ENTITY);
                expect(err.message).toBe('Email already exists');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });
    });
});