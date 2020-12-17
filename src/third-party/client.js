const axios = require('axios').default;
const config = require('../commons/config');

const googleAPIs = axios.create({
    baseURL: config.GOOGLE.BASE_URL,
    timeout: config.GOOGLE.TIMEOUT
});

module.exports = {
    googleAPIs
};
