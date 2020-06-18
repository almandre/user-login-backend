function removePassword(user) {
    // eslint-disable-next-line no-underscore-dangle
    const res = { ...user._doc };
    delete res.password;

    return res;
}

module.exports = { removePassword };