const jwt = require('jsonwebtoken');
const config = require('../../commons/config');

const secret = config.JWT.SECRET;
const expiresIn = config.JWT.EXPIRESIN;
const options = { expiresIn };

function generate(payload) {
    // eslint-disable-next-line no-underscore-dangle
    const _payload = (payload._doc) ? { ...payload._doc } : { ...payload };

    delete _payload.password;
    delete _payload.token;

    const token = jwt.sign(_payload, secret, options);

    return token;
}

function verify(token) {
    const decodedToken = jwt.verify(token, secret, options);

    return decodedToken;
}

module.exports = { generate, verify };