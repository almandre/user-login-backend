const user = require('./user');

const formatError = (message) => ({ message });

const contentType = {
    default: 'application/json; charset=utf-8'
};

module.exports = {
    formatError,
    contentType,
    user
};
