/* eslint-disable no-underscore-dangle */
const error = require('koa-json-error');

function apply(err) {
    return {
        message: err.message
    };
}

function format() {
    return error(apply);
}

module.exports = { format };
