const jwt = require('jsonwebtoken');
const config = require('./config');

const expiresIn = config.JWT.EXPIRESIN;

// eslint-disable-next-line no-underscore-dangle
const _options = { expiresIn };

function generate(payload, secret, options = _options) {
    // eslint-disable-next-line no-underscore-dangle
    const _payload = (payload._doc) ? { ...payload._doc } : { ...payload };

    delete _payload.password;
    delete _payload.token;

    const token = jwt.sign(_payload, secret, options);

    return token;
}

function verify(token, secret, options = _options) {
    const decodedToken = jwt.verify(token, secret, options);

    return decodedToken;
}

module.exports = { generate, verify };
