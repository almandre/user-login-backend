/* eslint-disable no-undef */
const moment = require('moment');
const { Types } = require('mongoose');
const httpStatus = require('http-status-codes');
const bCrypt = require('bcrypt');

const User = require('../../../../src/user/user.model');
const getUser = require('../../../../src/user/handlers/get-user.handler');
const token = require('../../../../src/user/util/token');

const mockUserId = Types.ObjectId();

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
    const user = { ...mockUserResponse };

    // eslint-disable-next-line no-underscore-dangle
    user._id = mockUserId;
    user.date_created = moment().valueOf();
    user.date_modified = null;
    user.last_login = moment().valueOf();

    return user;
};

const mockFindOneWithNoProjection = async () => {
    const user = { ...mockUserResponse };

    // eslint-disable-next-line no-underscore-dangle
    user._id = mockUserId;
    user.date_created = moment().valueOf();
    user.date_modified = null;
    user.last_login = moment().valueOf();
    user.token = token.generate(user);
    user.password = await bCrypt.hash('123456', 10);

    return user;
};

const mockCtx = {
    throw: jest.fn((status, message) => {
        const err = new Error(message);
        err.status = status;
        throw err;
    }).mockName('throw')
};

describe.only('get-user.handler', () => {
    let result;
    let findOneSpy;

    beforeEach(() => {
        findOneSpy = jest
            .spyOn(User, 'findOne')
            .mockName('findOne');
    });

    afterEach(() => {
        result = null;
        findOneSpy.mockRestore();
    });

    it('should get the user data', async () => {
        const cond = { _id: mockUserId };
        const projection = { password: 0, token: 0, __v: 0 };

        findOneSpy.mockImplementation(mockFindOne);

        result = await getUser(mockCtx, mockUserId, projection);

        expect(findOneSpy).toHaveBeenCalledWith(cond, projection);
        expect(result).toHaveProperty('_id');
        expect(result).not.toHaveProperty('token');
        expect(result).toHaveProperty('date_created');
        expect(result).toHaveProperty('last_login');
        expect(typeof result.date_created).toBe('number');
        expect(typeof result.last_login).toBe('number');
        expect(result).not.toHaveProperty('password');
        expect(result).toMatchObject(mockUserResponse);
    });

    it('should get the user data with no projection', async () => {
        const cond = { _id: mockUserId };
        const projection = {};

        findOneSpy.mockImplementation(mockFindOneWithNoProjection);

        result = await getUser(mockCtx, mockUserId);

        expect(findOneSpy).toHaveBeenCalledWith(cond, projection);
        expect(result).toHaveProperty('_id');
        expect(result).toHaveProperty('token');
        expect(result).toHaveProperty('date_created');
        expect(result).toHaveProperty('last_login');
        expect(typeof result.date_created).toBe('number');
        expect(typeof result.last_login).toBe('number');
        expect(result).toHaveProperty('password');
        expect(result).toMatchObject(mockUserResponse);
    });

    it('should not find any user', async () => {
        findOneSpy.mockReturnValue(null);

        try {
            await getUser(mockCtx, 'wrong user id');
        } catch (err) {
            result = err;
        }

        expect(mockCtx.throw).toHaveBeenCalled();
        expect(result.status).toBe(httpStatus.NOT_FOUND);
        expect(result.message).toBe('User not found');
    });
});