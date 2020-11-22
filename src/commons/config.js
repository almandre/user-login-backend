const dotenv = require('dotenv');

dotenv.config();

module.exports = {
    APP: process.env.APP,
    ENV: process.env.ENV,
    PORT: process.env.PORT,
    MONGODB: {
        URI: process.env.MONGODB_URI
    },
    BCRYPT: {
        SALTROUNDS: process.env.BCRYPT_SALTROUNDS
    },
    JWT: {
        SECRET: process.env.JWT_SECRET,
        EXPIRESIN: process.env.JWT_EXPIRESIN
    },
    GOOGLE: {
        API: {
            KEY: process.env.GOOGLE_API_KEY
        },
        GEOLOCATION: {
            URI: process.env.GOOGLE_GEOLOCATION_URI
        }
    }
};
