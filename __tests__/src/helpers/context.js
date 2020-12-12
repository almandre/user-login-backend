/* global jest */
/* eslint-disable no-use-before-define */

const set = jest.fn((key, value) => {
    ctx.response = { header: { [key]: value } };
}).mockName('setAuthToken');

const throwError = jest.fn((status, message) => {
    ctx.response = { status, message };
    const err = new Error(message);
    err.status = status;
    throw err;
}).mockName('throwError');

const mockRestore = () => {
    ctx.params = null;
    ctx.request = {
        header: null,
        body: null
    };
    ctx.response = null;
    ctx.throw.mockRestore();
};

const ctx = {
    set,
    throw: throwError,
    mockRestore
};

module.exports = ctx;
