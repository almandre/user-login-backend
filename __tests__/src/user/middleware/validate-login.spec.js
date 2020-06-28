/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const userMiddleware = require('../../../../src/user/middleware');

const mockUserLogin = {
    email: 'user1@xpto.com',
    password: '123456'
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

describe('validate-login', () => {
    afterEach(() => {
        mockCtx.mockRestore();
        mockNext.mockRestore();
    });

    describe('validateLogin', () => {
        beforeEach(() => {
            mockCtx.request = { body: { ...mockUserLogin } };
        });

        test('should validate login user login successfully', async () => {
            await userMiddleware.validateLogin(mockCtx, mockNext);

            expect(mockNext).toHaveBeenCalledTimes(1);
        });

        test('should require the user email', async () => {
            delete mockCtx.request.body.email;

            try {
                await userMiddleware.validateLogin(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should require the user password', async () => {
            delete mockCtx.request.body.password;

            try {
                await userMiddleware.validateLogin(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" missing required peer "password"');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });
    });
});