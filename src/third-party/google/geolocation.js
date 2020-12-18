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
    let geolocation;

    try {
        const response = await googleAPIs.post(path.GEOLOCATE, null, requestConfig);

        if (response) {
            geolocation = response.data;
        }
    } catch (error) {
        logError(error.response);
    }

    return geolocation;
}

module.exports = {
    geolocate
};
