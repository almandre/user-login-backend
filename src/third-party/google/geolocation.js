const { config } = require('../../commons');
const { googleAPIs } = require('../client');

const path = config.GOOGLE.GEOLOCATION.PATH;
const requestConfig = { params: { key: config.GOOGLE.API_KEY } };

const logError = (response) => {
    const { error } = response.data;

    const message = JSON.stringify(error);

    // eslint-disable-next-line no-console
    console.log(message);
};

async function geolocate() {
    let response;

    try {
        response = await googleAPIs.post(path.GEOLOCATE, null, requestConfig);
    } catch (error) {
        logError(error.response);
    }

    return response ? response.data : response;
}

module.exports = {
    geolocate
};
