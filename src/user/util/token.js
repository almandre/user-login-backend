const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

const secret = process.env.JWT_SECRET;
const expiresIn = process.env.JWT_EXPIRESIN;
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