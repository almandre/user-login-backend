/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');

const userController = require('../../../src/user/user.controller');
const geolocationService = require('../../../src/services/google/geolocation');

jest.mock('../../../src/user/user.model');

const mockUser = {
    name: 'User 1',
    email: 'newuser@xpto.com',
    password: '123456',
    phones: [
        {
            number: 123456789,
            area_code: 11
        }
    ],
    zip_code: '12345-678'
};

const mockUserLogin = {
    email: 'user1@xpto.com',
    password: '123456'
};

const mockUserId = '5ef227e1013dce25987dcb6a';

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
        mockCtx.status = null;
        mockCtx.body = null;
        mockCtx.params = null;
        mockCtx.request = {
            header: null,
            body: null
        };
        mockCtx.response = null;
        mockCtx.throw.mockRestore();
    }
};

const userElements = ['_id', 'name', 'email', 'phones', 'zip_code', 'date_created', 'last_login'];
const securityElements = ['password', 'token'];

describe('user.controller', () => {
    afterEach(() => {
        mockCtx.mockRestore();
    });

    describe('signup', () => {
        let geolocate;

        beforeEach(() => {
            geolocate = jest
                .spyOn(geolocationService, 'geolocate')
                .mockReturnValue(null)
                .mockName('geolocate');
        });

        afterEach(() => {
            geolocate.mockRestore();
        });

        test('should signup a new user', async () => {
            mockCtx.request = { body: { ...mockUser } };

            await userController.signup(mockCtx);

            expect(geolocate).toHaveBeenCalledTimes(1);
            expect(mockCtx.status).toBe(httpStatus.CREATED);
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(Object.keys(mockCtx.body)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(mockCtx.body)).not.toEqual(expect.arrayContaining(securityElements));
        });
    });

    describe('login', () => {
        test('should login to the application', async () => {
            mockCtx.request = { body: { ...mockUserLogin } };

            await userController.login(mockCtx);

            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(Object.keys(mockCtx.body)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(mockCtx.body)).not.toEqual(expect.arrayContaining(securityElements));
        });
    });

    describe('get', () => {
        test('should get the user data', async () => {
            mockCtx.params = { id: mockUserId };

            await userController.get(mockCtx);

            expect(Object.keys(mockCtx.body)).toEqual(expect.arrayContaining(userElements));
            expect(Object.keys(mockCtx.body)).not.toEqual(expect.arrayContaining(securityElements));
        });
    });
});