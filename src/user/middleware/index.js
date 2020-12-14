const validateUser = require('./validate-user');
const validateLogin = require('./validate-login');
const validateId = require('./validate-id');
const authenticate = require('./authenticate');
const generateToken = require('./generate-token');

module.exports = {
    validateUser,
    validateLogin,
    validateId,
    authenticate,
    generateToken
};
