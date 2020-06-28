/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const userMiddleware = require('../../../../src/user/middleware');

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

const mockCtx = {
    throw: jest.fn((status, message) => {
            mockCtx.response = { status, message };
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

const mockNext = jest.fn().mockName('next');

describe('validate-user', () => {
    afterEach(() => {
        mockCtx.mockRestore();
        mockNext.mockRestore();
    });

    describe('validateUser', () => {
        beforeEach(() => {
            mockCtx.request = {
                body: { ...mockUser }
            };
        });

        test('should validate user successfully', async () => {
            await userMiddleware.validateUser(mockCtx, mockNext);
            expect(mockNext).toHaveBeenCalledTimes(1);
        });

        test('should require the user name', async () => {
            delete mockCtx.request.body.name;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"name" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user email', async () => {
            delete mockCtx.request.body.email;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user password', async () => {
            delete mockCtx.request.body.password;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"password" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user phones', async () => {
            delete mockCtx.request.body.phones;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"phones" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user zip code', async () => {
            delete mockCtx.request.body.zip_code;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"zip_code" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });
    });
});