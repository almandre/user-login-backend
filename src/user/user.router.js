const Router = require('koa-router');
const userMiddleware = require('./user.middleware');
const userController = require('./user.controller');

const router = new Router();

router.post('/users/signup', userMiddleware.validateUser);
router.post('/users/signup', userController.signup);

router.post('/users/login', userMiddleware.validateLogin);
router.post('/users/login', userController.login);

router.get('/users/:id', userMiddleware.authenticate);
router.get('/users/:id', userMiddleware.validateId);
router.get('/users/:id', userController.getUser);

module.exports = router;