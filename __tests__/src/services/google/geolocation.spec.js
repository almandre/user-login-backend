/* eslint-disable no-undef */
const axios = require('axios').default;

const geolocationService = require('../../../../src/services/google/geolocation');

const geolocate = () => ({
    data: {
        location: {
            lat: 33.3632256,
            lng: -117.0874871
          },
          accuracy: 20
    },
    status: 200,
    statusText: 'OK'
});

const geolocateWithError = () => {
    const geolocation = {
        response: {
            data: {
                error: {
                    status: 400,
                    message: 'API key not valid. Please pass a valid API key.'
                }
            }
        }
    };
    throw geolocation;
};

jest.mock('axios');

describe('geolocation', () => {
    describe('geolocate', () => {
        beforeEach(() => {
            axios.post.mockName('geolocate');
        });

        afterEach(() => {
            axios.post.mockRestore();
        });

        test('should fetch the geolocation data successfully', async () => {
            axios.post.mockImplementation(geolocate);

            const geolocation = await geolocationService.geolocate();

            expect(axios.post).toHaveBeenCalled();
            expect(geolocation).toHaveProperty('location');
        });

        test('should not find any geolocation data', async () => {
            axios.post.mockImplementation(geolocateWithError);

            const geolocation = await geolocationService.geolocate();

            expect(axios.post).toHaveBeenCalled();
            expect(geolocation).toBeUndefined();
        });
    });
});
