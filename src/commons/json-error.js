/* eslint-disable no-underscore-dangle */
const error = require('koa-json-error');

function _apply(err) {
    return {
        mensagem: err.message
    };
}

function format() {
    return error(_apply);
}

module.exports = { format };