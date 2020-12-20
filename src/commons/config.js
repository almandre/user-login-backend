const dotenv = require('dotenv');

dotenv.config();

module.exports = {
    APP: {
        NAME: process.env.APP_NAME || 'user-registration',
        NODE_ENV: process.env.APP_NODE_ENV || 'development',
        PORT: process.env.APP_PORT || 3000,
        KEYS: [
            'some secret hurr'
        ],
    },
    MONGODB: {
        URI: process.env.MONGODB_URI || 'mongodb://localhost/user-registration'
    },
    BCRYPT: {
        SALTROUNDS: process.env.BCRYPT_SALTROUNDS || 10
    },
    JWT: {
        SECRET: process.env.JWT_SECRET || '15eebb89-bb82-41fc-b3bd-c262ae4fd8da',
        EXPIRESIN: process.env.JWT_EXPIRESIN || 1800000
    },
    GOOGLE: {
        API_KEY: process.env.GOOGLE_API_KEY,
        BASE_URL: process.env.GOOGLE_BASE_URL || 'https://www.googleapis.com',
        TIMEOUT: Number(process.env.GOOGLE_TIMEOUT) || 2000,
        GEOLOCATION: {
            PATH: {
                GEOLOCATE: process.env.GOOGLE_GEOLOCATION_GEOLOCATE_PATH || '/geolocation/v1/geolocate'
            }
        }
    }
};
