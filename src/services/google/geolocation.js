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
        console.log(`Geolocation Error: ${error.message}`);
    }

    return (res) ? res.data : res;
}

module.exports = { geolocate };