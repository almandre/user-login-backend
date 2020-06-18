function removePassword(user) {
    // eslint-disable-next-line no-underscore-dangle
    const res = { ...user._doc };
    delete res.senha;

    return res;
}

module.exports = { removePassword };