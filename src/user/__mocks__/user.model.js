/* eslint-disable no-undef */
const moment = require('moment');
const bCrypt = require('bcrypt');

const { token, config } = require('../../commons');

const model = jest.createMockFromModule('../user.model');

const secret = config.JWT.SECRET;

const mockUser = {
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

const isValidCond = (cond) => {
    const newUser = 'newuser@xpto.com';
    const unknownUser = '5ef4b7dafb58aa05b0bf74a8';

    // eslint-disable-next-line no-underscore-dangle
    if (!cond._id && !cond.email) {
        return false;
    }

    // eslint-disable-next-line no-underscore-dangle
    if (cond._id === unknownUser) {
        return false;
    }

    if (cond.email === newUser) {
        return false;
    }

    return true;
};

const findOne = async (cond, projection) => {
    if (!isValidCond(cond)) {
        return null;
    }

    const user = { ...mockUser };

    // eslint-disable-next-line no-underscore-dangle
    user._id = cond._id;

    user.date_created = moment().valueOf();
    user.date_modified = null;
    user.last_login = moment().valueOf();

    if (projection) {
        if (projection.password !== 0) {
            user.password = await bCrypt.hash('123456', 10);
        }
        if (projection.token !== 0) {
            user.token = token.generate(user, secret);
        }
        // eslint-disable-next-line no-underscore-dangle
        if (projection.__v !== 0) {
            // eslint-disable-next-line no-underscore-dangle
            user.__v = 0;
        }
    }

    return user;
};

const findOneAndUpdate = async (cond, doc, queryOptions) => {
    if (!isValidCond(cond)) {
        return null;
    }

    const user = { ...doc };

    if (!doc.date_created) {
        user.date_created = moment().valueOf();
        user.date_modified = null;
        user.last_login = moment().valueOf();
    }

    if (queryOptions.projection) {
        if (queryOptions.projection.password === 0) {
            delete user.password;
        }
        if (queryOptions.projection.token === 0) {
            delete user.token;
        }
        // eslint-disable-next-line no-underscore-dangle
        if (queryOptions.projection.__v === 0) {
            // eslint-disable-next-line no-underscore-dangle
            delete user.__v;
        }
    }

    if (!queryOptions.new) {
        return doc;
    }

    // eslint-disable-next-line new-cap
    return user;
};

const deleteOne = async (cond) => {
    let deletedCount = 0;

    if (cond) {
        const { _id } = cond;

        if (_id === '5fd6c44ad1c1a12e888c2699') {
            deletedCount = 1;
        }
    }

    return { deletedCount };
};

model.findOne = findOne;
model.findOneAndUpdate = findOneAndUpdate;
model.deleteOne = deleteOne;

module.exports = model;
