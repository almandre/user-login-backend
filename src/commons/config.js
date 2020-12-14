const dotenv = require('dotenv');

dotenv.config();

module.exports = {
    APP: process.env.APP || 'koa-user',
    ENV: process.env.ENV || 'development',
    PORT: process.env.PORT || 3000,
    KEYS: [
        'some secret hurr'
    ],
    MONGODB: {
        URI: process.env.MONGODB_URI || 'mongodb://localhost/koa-user'
    },
    BCRYPT: {
        SALTROUNDS: process.env.BCRYPT_SALTROUNDS || 10
    },
    JWT: {
        SECRET: process.env.JWT_SECRET || '15eebb89-bb82-41fc-b3bd-c262ae4fd8da',
        EXPIRESIN: process.env.JWT_EXPIRESIN || 1800000
    },
    GOOGLE: {
        API: {
            KEY: process.env.GOOGLE_API_KEY
        },
        GEOLOCATION: {
            URI: process.env.GOOGLE_GEOLOCATION_URI || 'https://www.googleapis.com/geolocation/v1/geolocate'
        }
    }
};
