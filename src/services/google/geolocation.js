/* eslint-disable no-console */
const axios = require('axios').default;
const config = require('../../commons/config');

const key = config.GOOGLE.API.KEY;
const url = config.GOOGLE.GEOLOCATION.URI;

async function geolocate() {
    let res;

    try {
        res = await axios.post(url, null, { params: { key } });
    } catch (error) {
        if (error.response) {
            const { data } = error.response;
            console.log(`Geolocation Error: ${JSON.stringify(data.error)}`);
        }
    }

    if (res) {
        res = res.data;
    }

    return res;
}

module.exports = { geolocate };