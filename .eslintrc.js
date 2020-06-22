module.exports = {
    env: {
      browser: true,
      es6: true,
      node: true,
    },
    extends: [
      'airbnb-base',
    ],
    globals: {
      Atomics: 'readonly',
      SharedArrayBuffer: 'readonly',
    },
    parserOptions: {
      ecmaVersion: 2018,
      sourceType: 'module',
    },
    rules: {
      'linebreak-style': 0,
      'comma-dangle': 0,
      indent: 0,
      'eol-last': 0,
      'no-return-await': 0,
      'dot-notation': 0
    },
};
