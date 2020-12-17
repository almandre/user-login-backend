/* global jest, describe, test, expect, beforeEach, afterEach */
const { googleAPIs } = require('../../../src/third-party/client');

const { geolocationAPI } = require('../../../src/third-party/google');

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

jest.mock('../../../src/third-party/client');

describe('geolocation', () => {
    describe('geolocate', () => {
        beforeEach(() => {
            googleAPIs.post.mockName('geolocate');
        });

        afterEach(() => {
            googleAPIs.post.mockRestore();
        });

        test('should fetch the geolocation data successfully', async () => {
            googleAPIs.post.mockImplementation(geolocate);

            const geolocation = await geolocationAPI.geolocate();

            expect(googleAPIs.post).toHaveBeenCalled();
            expect(geolocation).toHaveProperty('location');
        });

        test('should not find any geolocation data', async () => {
            googleAPIs.post.mockImplementation(geolocateWithError);

            const geolocation = await geolocationAPI.geolocate();

            expect(googleAPIs.post).toHaveBeenCalled();
            expect(geolocation).toBeUndefined();
        });
    });
});
