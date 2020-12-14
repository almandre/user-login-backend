const Router = require('koa-router');
const userMiddleware = require('./middleware');
const userController = require('./user.controller');

const router = new Router({
    prefix: '/users'
});

router.post('/signup',
    userMiddleware.validateUser,
    userMiddleware.generateToken,
    userController.signup);

router.post('/login',
    userMiddleware.validateLogin,
    userMiddleware.generateToken,
    userController.login);

router.get('/:id',
    userMiddleware.authenticate,
    userMiddleware.validateId,
    userController.get);

router.post('/logout',
    userController.logout);

module.exports = router;
