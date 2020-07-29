const Router = require('koa-router');
const userMiddleware = require('./middleware');
const userController = require('./user.controller');

const router = new Router({
    prefix: '/users'
});

router.post('/signup',
    userMiddleware.validateUser,
    userController.signup);

router.post('/login',
    userMiddleware.validateLogin,
    userController.login);

router.get('/:id',
    userMiddleware.authenticate,
    userMiddleware.validateId,
    userController.get);

module.exports = router;