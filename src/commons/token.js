const jwt = require('jsonwebtoken');
const config = require('./config');

const expiresIn = config.JWT.EXPIRESIN;
const defaultOptions = { expiresIn };
const prefix = 'Bearer';

const format = (token) => `${prefix} ${token}`;

const extract = (token) => {
    if (typeof token === 'string' && token.length > 0) {
        return token.split(prefix)[1].trim();
    }

    return token;
};

function generate(payload, secret, options = defaultOptions) {
    // eslint-disable-next-line no-underscore-dangle
    const data = (payload._doc) ? { ...payload._doc } : { ...payload };

    delete data.password;

    const token = jwt.sign(data, secret, options);

    return format(token);
}

function verify(formatedToken, secret, options = defaultOptions) {
    const token = extract(formatedToken);

    const decodedToken = jwt.verify(token, secret, options);

    return decodedToken;
}

module.exports = { generate, verify };
