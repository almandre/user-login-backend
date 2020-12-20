/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
/* global jest */
const moment = require('moment');

const { data } = require('../../../helpers').user;

const model = jest.createMockFromModule('../user.model');

const newEmail = 'newuser@xpto.com';
const deleteId = '5fd6c44ad1c1a12e888c2699';
const encryptedPassword = '$2b$10$on0CU1vmV1BMu97VsKIxXOJq8MG4WlG0giXxGNgpyPNF26ha6rIWu';

const isValid = (cond) => {
    let result;

    const { _id, email } = cond;

    if (_id) {
        result = true;
    } else if (email && email !== newEmail) {
        result = true;
    }

    return result;
};

const setProjection = (user, property, key, value) => {
    if (property === 0) {
        delete user[key];
    } else {
        user[key] = value;
    }
};

const createUser = (_id, source, projection) => {
    const user = {
        _id,
        ...source,
        dateCreated: moment().valueOf(),
        lastLogin: moment().valueOf()
    };

    if (projection) {
        const { password, __v } = projection;

        setProjection(user, password, 'password', encryptedPassword);
        setProjection(user, __v, '__v', 0);
    }

    return user;
};

const findOne = (cond, projection) => {
    if (!isValid(cond)) { return null; }

    const { _id } = cond;

    const user = createUser(_id, data, projection);

    return user;
};

const findOneAndUpdate = (cond, doc, options) => {
    if (!isValid(cond)) { return null; }

    const { _id } = cond;

    const { projection } = options;

    const user = createUser(_id, doc, projection);

    return user;
};

const deleteOne = (cond) => {
    let deletedCount = 0;

    if (cond) {
        const { _id } = cond;

        if (_id === deleteId) {
            deletedCount = 1;
        }
    }

    return { deletedCount };
};

model.findOne = findOne;
model.findOneAndUpdate = findOneAndUpdate;
model.deleteOne = deleteOne;

module.exports = model;
