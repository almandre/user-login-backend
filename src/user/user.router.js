const Router = require('koa-router');
const userMiddleware = require('./user.middleware');
const userController = require('./user.controller');

const router = new Router();

router.post('/users/signup',
    userMiddleware.validateUser,
    userController.signup);

router.post('/users/login',
    userMiddleware.validateLogin,
    userController.login);

router.get('/users/:id',
    userMiddleware.authenticate,
    userMiddleware.validateId,
    userController.get);

module.exports = router;