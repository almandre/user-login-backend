/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');
const moment = require('moment');

const { token, config } = require('../../../../src/commons');
const userMiddleware = require('../../../../src/user/middleware');
const userHandlers = require('../../../../src/user/handlers');

const secret = config.JWT.SECRET;

const mockUser = {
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

const mockUserToken = token.generate(mockUser, secret);

const mockCtx = {
    set: jest.fn((key, value) => {
        mockCtx.response = { header: { [key]: value } };
    }).mockName('setAuthToken'),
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

const getUserResponse = (ctx, id) => {
    const unknownUser = '5ef4b7dafb58aa05b0bf74a8';

    if (id === unknownUser) {
        const err = new Error('User not found');
        err.status = httpStatus.NOT_FOUND;
        throw err;
    }

    const user = { ...mockUser };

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
    beforeEach(() => {
        mockCtx.mockRestore();
        mockNext.mockRestore();
    });

    describe('authenticate', () => {
        let getUser;

        beforeEach(() => {
            getUser = jest
                .spyOn(userHandlers, 'getUser')
                .mockImplementation(getUserResponse)
                .mockName('getUser');
        });

        afterEach(() => {
            getUser.mockRestore();
        });

        test('should authenticate user successfully', async () => {
            mockCtx.request.header = { 'auth-token': mockUserToken };

            await userMiddleware.authenticate(mockCtx, mockNext);

            expect(getUser).toHaveBeenCalledTimes(1);
            expect(mockNext).toHaveBeenCalledTimes(1);
        });

        test('should invalid old token', async () => {
            const user = { ...mockUser };
            user.date_created = moment().subtract(1, 'days');

            mockCtx.request.header = { 'auth-token': token.generate(user, secret) };

            try {
                await userMiddleware.authenticate(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.CONFLICT);
                expect(err.message).toBe('Access not allowed');
            }

            expect(getUser).toHaveBeenCalledTimes(1);
            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should invalid malformed token', async () => {
            mockCtx.request.header = { 'auth-token': 'wrong-token' };

            try {
                await userMiddleware.authenticate(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Access not allowed');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });

        test('should not recognize the user decoded token', async () => {
            const unknownUser = { ...mockUser };

            // eslint-disable-next-line no-underscore-dangle
            unknownUser._id = '5ef4b7dafb58aa05b0bf74a8';

            mockCtx.request.header = { 'auth-token': token.generate(unknownUser, secret) };

            try {
                await userMiddleware.authenticate(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Access not allowed');
            }

            expect(getUser).toHaveBeenCalledTimes(1);
            expect(mockCtx.throw).toHaveBeenCalled();
        });

        test('should expire the user token', async () => {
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