/* eslint-disable no-undef */
const moment = require('moment');
const { Types } = require('mongoose');
const bCrypt = require('bcrypt');
const httpStatus = require('http-status-codes');

const User = require('../../../../src/user/user.model');
const loginUser = require('../../../../src/user/handlers/login-user.handler');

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
    name: 'User 1',
    email: 'user1@xpto.com',
    phones: [
        {
            number: 123456789,
            area_code: 11
        }
    ],
    zip_code: '12345-678'
};

const mockFindOne = async () => {
    const user = { ...mockUser };

    // eslint-disable-next-line no-underscore-dangle
    user._id = Types.ObjectId();
    user.password = await bCrypt.hash('123456', 10);
    user.date_created = moment().valueOf();
    user.date_modified = null;
    user.last_login = null;

    return user;
};

const mockFindOneAndUpdate = (cond, doc) => {
    const user = { ...doc };

    user.date_created = moment().valueOf();
    user.date_modified = null;

    expect(user).toHaveProperty('_id');
    expect(user).toHaveProperty('password');
    expect(user).toHaveProperty('token');

    // eslint-disable-next-line no-underscore-dangle
    expect(typeof user._id).toBe('object');
    expect(typeof user.password).toBe('string');
    expect(typeof user.token).toBe('string');

    delete user.password;
    delete user.token;

    return user;
};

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

describe('login-user.handler', () => {
    let findOneSpy;
    let findOneAndUpdateSpy;

    beforeEach(() => {
        mockCtx.mockRestore();

        findOneSpy = jest
            .spyOn(User, 'findOne')
            .mockName('findOne');

        findOneAndUpdateSpy = jest
            .spyOn(User, 'findOneAndUpdate')
            .mockImplementation(mockFindOneAndUpdate)
            .mockName('findOneAndUpdate');
    });

    afterEach(() => {
        findOneSpy.mockRestore();
        findOneAndUpdateSpy.mockRestore();
    });

    describe('loginUser', () => {
        it('should login to the application', async () => {
            const email = { email: mockUser.email };
            const projection = { token: 0, __v: 0 };

            findOneSpy.mockImplementation(mockFindOne);

            const result = await loginUser(mockCtx, mockUser.email, mockUser.password);

            expect(findOneSpy).toHaveBeenCalledWith(email, projection);
            expect(findOneAndUpdateSpy).toHaveBeenCalled();
            expect(mockCtx.set).toHaveBeenCalled();
            expect(mockCtx.response.header).toHaveProperty('Auth-Token');
            expect(typeof mockCtx.response.header['Auth-Token']).toBe('string');
            expect(result).toHaveProperty('_id');
            expect(result).not.toHaveProperty('token');
            expect(result).toHaveProperty('date_created');
            expect(result).toHaveProperty('last_login');
            expect(typeof result.date_created).toBe('number');
            expect(typeof result.last_login).toBe('number');
            expect(result).not.toHaveProperty('password');
            expect(result).toMatchObject(mockUserResponse);
        });

        it('should invalid the email', async () => {
            findOneSpy.mockReturnValue(null);

            try {
                await loginUser(mockCtx, null);
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });

        it('should invalid the password', async () => {
            findOneSpy.mockImplementation(mockFindOne);

            try {
                await loginUser(mockCtx, mockUser.email, '999999');
            } catch (err) {
                expect(err.status).toBe(httpStatus.UNAUTHORIZED);
                expect(err.message).toBe('Invalid user or password');
            }

            expect(mockCtx.throw).toHaveBeenCalled();
        });
    });
});