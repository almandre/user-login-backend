/* eslint-disable no-undef */
const { Types } = require('mongoose');
const moment = require('moment');
const httpStatus = require('http-status-codes');

const userController = require('../../../src/user/user.controller');
const userHandlers = require('../../../src/user/handlers');
const geolocationService = require('../../../src/services/google/geolocation');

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

describe('user.controller', () => {
    afterEach(() => {
        mockCtx.mockRestore();
    });

    describe('signup', () => {
        let geolocateSpy;
        let signupUserSpy;

        beforeEach(() => {
            geolocateSpy = jest
                .spyOn(geolocationService, 'geolocate')
                .mockReturnValue(null)
                .mockName('geolocate');

            signupUserSpy = jest
                .spyOn(userHandlers, 'signupUser')
                .mockImplementation((ctx) => {
                    ctx.response = {
                        header: {
                            'Auth-Token': 'string'
                        }
                    };

                    return { ...mockUserResponse };
                })
                .mockName('signupUser');
        });

        afterEach(() => {
            signupUserSpy.mockRestore();
            geolocateSpy.mockRestore();
        });

        it('should signup a new user', async () => {
            mockCtx.request = { body: { ...mockUser } };

            await userController.signup(mockCtx);

            expect(geolocateSpy).toHaveBeenCalled();
            expect(signupUserSpy).toHaveBeenCalled();
            expect(mockCtx.status).toBe(httpStatus.CREATED);
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(mockCtx.body).toMatchObject(mockUserResponse);
        });
    });

    describe('login', () => {
        let loginUserSpy;

        beforeEach(() => {
            loginUserSpy = jest
                .spyOn(userHandlers, 'loginUser')
                .mockImplementation((ctx) => {
                    ctx.response = {
                        header: {
                            'Auth-Token': 'string'
                        }
                    };

                    ctx.status = httpStatus.OK;

                    return { ...mockUserResponse };
                })
                .mockName('signupUser');
        });

        afterEach(() => {
            loginUserSpy.mockRestore();
        });

        it('should login to the application', async () => {
            mockCtx.request = { body: { ...mockUserLogin } };

            await userController.login(mockCtx);

            expect(loginUserSpy).toHaveBeenCalled();
            expect(mockCtx.status).toBe(httpStatus.OK);
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(mockCtx.body).toMatchObject(mockUserResponse);
        });
    });

    describe('get', () => {
        let getUserSpy;

        beforeEach(() => {
            getUserSpy = jest
                .spyOn(userHandlers, 'getUser')
                .mockImplementation((ctx) => {
                    ctx.status = httpStatus.OK;
                    return { ...mockUserResponse };
                })
                .mockName('getUser');
        });

        afterEach(() => {
            getUserSpy.mockRestore();
        });

        it('should get the user data', async () => {
            mockCtx.params = { id: Types.ObjectId() };

            await userController.get(mockCtx);

            expect(getUserSpy).toHaveBeenCalled();
            expect(mockCtx.status).toBe(httpStatus.OK);
            expect(mockCtx.body).toMatchObject(mockUserResponse);
        });
    });
});