/* eslint-disable no-console */
const axios = require('axios').default;
const dotenv = require('dotenv');

dotenv.config();

const key = process.env.GOOGLE_API_KEY;
const url = process.env.GOOGLE_GEOLOCATION_API;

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