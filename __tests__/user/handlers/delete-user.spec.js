/* global jest, describe, test, expect */
const { createMockContext } = require('@shopify/jest-koa-mocks');
const mongoose = require('mongoose');

const { deleteUser } = require('../../../src/user/handlers');

const userIdForDelete = require('../payloads/userIdForDelete.json');

jest.mock('../../../src/user/user.model');

describe('delete-user', () => {
    describe('deleteUser', () => {
        test('should delete the user sucessfully', async () => {
            const ctx = createMockContext();

            await deleteUser(ctx, userIdForDelete);

            expect(ctx.throw).toBeCalledTimes(0);
        });

        test('should not find any user', async () => {
            const ctx = createMockContext();

            await deleteUser(ctx, mongoose.Types.ObjectId());

            expect(ctx.throw).toBeCalledTimes(1);
        });
    });
});
