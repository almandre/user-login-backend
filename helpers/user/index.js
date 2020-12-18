const data = {
    name: 'User 1',
    email: 'user1@xpto.com',
    password: '123456',
    phones: [
        {
            number: 123456789,
            areaCode: 11
        }
    ],
    zipCode: '12345-678'
};

const properties = [
    '_id',
    'name',
    'email',
    'phones',
    'zipCode',
    'dateCreated',
    'lastLogin'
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
