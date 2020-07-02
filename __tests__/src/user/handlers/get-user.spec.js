/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const getUser = require('../../../../src/user/handlers/get-user');

const userId = require('../payloads/userId.json');
const userElements = require('../payloads/userElements.json');
const userSecurityElements = require('../payloads/userSecurityElements.json');

jest.mock('../../../../src/user/user.model');

const mockCtx = {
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

describe('get-users', () => {
    describe('getUser', () => {
        test('should get the user data', async () => {
            const projection = { password: 0, token: 0, __v: 0 };

            const result = await getUser(mockCtx, userId, projection);

            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).not.toEqual(expect.arrayContaining(userSecurityElements));
        });

        test('should get the user data with no projection', async () => {
            const result = await getUser(mockCtx, userId);

            expect(Object.keys(result)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(result)).toEqual(expect.arrayContaining(userSecurityElements));
        });

        test('should not find any user', async () => {
            try {
                await getUser(mockCtx, null);
            } catch (err) {
                expect(err.status).toBe(httpStatus.NOT_FOUND);
                expect(err.message).toBe('User not found');
            }

            expect(mockCtx.throw).toHaveBeenCalled();

            mockCtx.mockRestore();
        });
    });
});