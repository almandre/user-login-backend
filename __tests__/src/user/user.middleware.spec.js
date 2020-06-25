/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');
const moment = require('moment');

const token = require('../../../src/user/util/token');
const userMiddleware = require('../../../src/user/user.middleware');
const userHandlers = require('../../../src/user/handlers');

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

const mockUserResponse = {
    _id: Types.ObjectId().toHexString(),
    name: 'User 1',
    email: 'user1@xpto.com',
    password: '123456',
    phones: [
        {
            number: 123456789,
            area_code: 11
        }
    ],
    zip_code: '12345-678',
    date_created: moment().valueOf(),
    date_modified: null,
    last_login: moment().valueOf()
};

const mockUserLogin = {
    email: 'user1@xpto.com',
    password: '123456'
};

const mockUserToken = token.generate(mockUserResponse);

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

const mockGetUser = (ctx, id) => {
    const unknownUser = '5ef4b7dafb58aa05b0bf74a8';

    if (id === unknownUser) {
        const err = new Error('User not found');
        err.status = httpStatus.NOT_FOUND;
        throw err;
    }

    const user = { ...mockUserResponse };

    // eslint-disable-next-line no-underscore-dangle
    user._id = id;

    // eslint-disable-next-line no-underscore-dangle
    user._doc = { token: mockUserToken };

    mockCtx.response = { body: user };

    mockCtx.response.status = httpStatus.OK;

    return user;
};

const mockExpiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRlX2NyZWF0ZWQiOjE1OTI5MjgxNTE2NjUsImxhc3RfbG9naW4iOjE1OTI5MjgyNDc1NTcsIl9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YSIsImVtYWlsIjoidGVzdEB4cHRvLmNvbSIsIm5hbWUiOiJUZXN0IiwicGFzc3dvcmQiOiIkMmIkMTAkRGNUa1phT2MyQ2l1YkkweWExeEZsTy5sZWYxU0hHNm9aNkVmSUFlallaY0szLmNlOGJyZkciLCJwaG9uZXMiOlt7Il9pZCI6IjVlZjIyN2UxMDEzZGNlMjU5ODdkY2I2YiIsIm51bWJlciI6MTIzNDEyMzQ1LCJhcmVhX2NvZGUiOjExfV0sInppcF9jb2RlIjoiMTIzNDUtMTIzIiwiaWF0IjoxNTkyOTI4MjQ3LCJleHAiOjE1OTI5MjgyNDd9.qdH5_UmS3c8pOluYq5T9WgakVgRbRMwO-9Pv6v0kUzw';

describe('user.middleware', () => {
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

        it('should validate user successfully', async () => {
            await userMiddleware.validateUser(mockCtx, mockNext);
            expect(mockNext).toHaveBeenCalled();
        });

        it('should require the user name', async () => {
            delete mockCtx.request.body.name;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"name" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should require the user email', async () => {
            delete mockCtx.request.body.email;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should require the user password', async () => {
            delete mockCtx.request.body.password;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"password" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should require the user phones', async () => {
            delete mockCtx.request.body.phones;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"phones" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should require the user zip code', async () => {
            delete mockCtx.request.body.zip_code;

            try {
                await userMiddleware.validateUser(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"zip_code" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });
    });

    describe('validateLogin', () => {
        beforeEach(() => {
            mockCtx.request = { body: { ...mockUserLogin } };
        });

        it('should validate login user login successfully', async () => {
            await userMiddleware.validateLogin(mockCtx, mockNext);

            expect(mockNext).toHaveBeenCalled();
        });

        it('should require the user email', async () => {
            delete mockCtx.request.body.email;

            try {
                await userMiddleware.validateLogin(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" is required');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should require the user password', async () => {
            delete mockCtx.request.body.password;

            try {
                await userMiddleware.validateLogin(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('"email" missing required peer "password"');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });
    });

    describe('validateId', () => {
        it('should validate user id successfully', async () => {
            mockCtx.params = { id: `${Types.ObjectId()}` };

            userMiddleware.validateId(mockCtx, mockNext);

            expect(mockNext).toHaveBeenCalled();
        });

        it('should invalid user id', async () => {
            mockCtx.params = { id: `${0}` };

            try {
                await userMiddleware.validateId(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('Invalid id');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });
    });

    describe('authenticate', () => {
        let getUserSpy;

        beforeEach(() => {
            getUserSpy = jest
                .spyOn(userHandlers, 'getUser')
                .mockImplementation(mockGetUser)
                .mockName('getUser');
        });

        afterEach(() => {
            getUserSpy.mockRestore();
        });

        it('should authenticate user successfully', async () => {
            mockCtx.request.header = { 'auth-token': mockUserToken };

            await userMiddleware.authenticate(mockCtx, mockNext);

            expect(getUserSpy).toHaveBeenCalled();
            expect(mockNext).toHaveBeenCalled();
        });

        it('should invalid old token', async () => {
            const user = { ...mockUserResponse };
            user.date_created = moment().subtract(1, 'days');

            mockCtx.request.header = { 'auth-token': token.generate(user) };

            try {
                await userMiddleware.authenticate(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.CONFLICT);
                expect(err.message).toBe('Access not allowed');
            }

            expect(getUserSpy).toHaveBeenCalled();
            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should invalid malformed token', async () => {
            mockCtx.request.header = { 'auth-token': 'wrong-token' };

            try {
                await userMiddleware.authenticate(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Access not allowed');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should not recognize the user decoded token', async () => {
            const unknownUser = { ...mockUserResponse };

            // eslint-disable-next-line no-underscore-dangle
            unknownUser._id = '5ef4b7dafb58aa05b0bf74a8';

            mockCtx.request.header = { 'auth-token': token.generate(unknownUser) };

            try {
                await userMiddleware.authenticate(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Access not allowed');
            }

            expect(getUserSpy).toHaveBeenCalled();
            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should expire the user token', async () => {
            mockCtx.request.header = { 'auth-token': mockExpiredToken };

            try {
                await userMiddleware.authenticate(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid Session');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });
    });
});