/* eslint-disable no-underscore-dangle */
/* global jest */
const moment = require('moment');
const bCrypt = require('bcrypt');

const { data } = require('../../../helpers').user;

const model = jest.createMockFromModule('../user.model');

const isValid = (cond) => {
    let result;

    const { _id, email } = cond;

    if (_id) {
        result = true;
    } else if (email && email !== 'newuser@xpto.com') {
        result = true;
    }

    return result;
};

const createUser = async (_id, source, projection) => {
    const user = {
        _id,
        ...source,
        dateCreated: moment().valueOf(),
        lastLogin: moment().valueOf()
    };

    if (projection) {
        const { password, __v } = projection;

        if (password === 0) {
            delete user.password;
        } else {
            user.password = await bCrypt.hash('123456', 10);
        }
        if (__v === 0) {
            delete user.__v;
        } else {
            user.__v = 0;
        }
    }

    return user;
};

const findOne = async (cond, projection) => {
    if (!isValid(cond)) { return null; }

    const { _id } = cond;

    const user = await createUser(_id, data, projection);

    return user;
};

const findOneAndUpdate = async (cond, doc, options) => {
    if (!isValid(cond)) { return null; }

    const { _id } = cond;

    const { projection } = options;

    const user = await createUser(_id, doc, projection);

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
