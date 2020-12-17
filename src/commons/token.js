const jwt = require('jsonwebtoken');
const config = require('./config');

const expiresIn = config.JWT.EXPIRESIN;

// eslint-disable-next-line no-underscore-dangle
const _options = { expiresIn };

const format = (token) => `Bearer ${token}`;

const extract = (token) => {
    if (typeof token === 'string' && token.length > 0) {
        return token.split('Bearer')[1].trim();
    }

    return token;
};

function generate(payload, secret, options = _options) {
    // eslint-disable-next-line no-underscore-dangle
    const data = (payload._doc) ? { ...payload._doc } : { ...payload };

    delete data.password;

    const token = jwt.sign(data, secret, options);

    return format(token);
}

function verify(formatToken, secret, options = _options) {
    const token = extract(formatToken);

    const decodedToken = jwt.verify(token, secret, options);

    return decodedToken;
}

module.exports = { generate, verify };
