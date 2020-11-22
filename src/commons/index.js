const db = require('./db');
const error = require('./error');
const config = require('./config');
const token = require('./token');

module.exports = {
    error,
    db,
    config,
    token
};
