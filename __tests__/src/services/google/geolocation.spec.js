/* eslint-disable no-undef */
const axios = require('axios').default;

const geolocationService = require('../../../../src/services/google/geolocation');

const mockGeolocation = () => ({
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

const mockGeolocationError = () => {
    throw new Error('Request failed');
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

        it('should fetch the geolocation data successfully', async () => {
            axios.post.mockImplementation(mockGeolocation);

            const geolocation = await geolocationService.geolocate();

            expect(axios.post).toHaveBeenCalled();
            expect(geolocation).toHaveProperty('location');
            expect(geolocation).toHaveProperty('accuracy');
            expect(geolocation.location).toHaveProperty('lat');
            expect(geolocation.location).toHaveProperty('lng');
        });

        it('should not find any geolocation data', async () => {
            axios.post.mockImplementation(mockGeolocationError);

            const geolocation = await geolocationService.geolocate();

            expect(axios.post).toHaveBeenCalled();
            expect(geolocation).toBeUndefined();
        });
    });
});