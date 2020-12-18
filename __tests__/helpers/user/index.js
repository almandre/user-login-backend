const data = {
    name: 'User 1',
    email: 'user1@xpto.com',
    password: '123456',
    phones: [
        {
            number: 123456789,
            area_code: 11
        }
    ],
    zip_code: '12345-678'
};

const properties = [
    '_id',
    'name',
    'email',
    'phones',
    'zip_code',
    'date_created',
    'last_login'
];

const login = {
    email: 'user1@xpto.com',
    password: '123456'
};

module.exports = {
    data,
    properties,
    login,
};
