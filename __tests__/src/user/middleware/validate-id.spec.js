/* eslint-disable no-undef */
const httpStatus = require('http-status-codes');
const { Types } = require('mongoose');

const userMiddleware = require('../../../../src/user/middleware');

const mockCtx = {
    throw: jest.fn((status, message) => {
            mockCtx.response = { status, message };
            const err = new Error(message);
            err.status = status;
            throw err;
        }).mockName('throwError'),
    mockRestore: () => {
        mockCtx.params = null;
        mockCtx.request = {
            header: null,
            body: null
        };
        mockCtx.response = null;
        mockCtx.throw.mockRestore();
    }
};

const mockNext = jest.fn().mockName('next');

describe('validate-id', () => {
    afterEach(() => {
        mockCtx.mockRestore();
        mockNext.mockRestore();
    });

    describe('validateId', () => {
        test('should validate user id successfully', async () => {
            mockCtx.params = { id: `${Types.ObjectId()}` };

            userMiddleware.validateId(mockCtx, mockNext);

            expect(mockNext).toHaveBeenCalledTimes(1);
        });

        test('should invalid user id', async () => {
            mockCtx.params = { id: `${0}` };

            try {
                await userMiddleware.validateId(mockCtx, mockNext);
            } catch (err) {
                expect(err.status).toBe(httpStatus.BAD_REQUEST);
                expect(err.message).toBe('Invalid id');
            }

            expect(mockCtx.throw).toHaveBeenCalledTimes(1);
        });
    });
});