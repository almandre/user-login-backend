/* global jest, describe, test, expect */
const { createMockContext } = require('@shopify/jest-koa-mocks');
const mongoose = require('mongoose');

const { deleteUser } = require('../../../src/user/handlers');

jest.mock('../../../src/user/user.model');

describe('delete-user', () => {
    const userId = '5fd6c44ad1c1a12e888c2699';

    describe('deleteUser', () => {
        test('should delete the user sucessfully', async () => {
            const ctx = createMockContext();

            await deleteUser(ctx, userId);

            expect(ctx.throw).toBeCalledTimes(0);
        });

        test('should not find any user', async () => {
            const ctx = createMockContext();

            await deleteUser(ctx, mongoose.Types.ObjectId());

            expect(ctx.throw).toBeCalledTimes(1);
        });
    });
});
