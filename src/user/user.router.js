const Router = require('koa-router');
const validationMiddleware = require('./middleware/validation.middleware');
const userController = require('./user.controller');

const router = new Router();

router.post('/users/signup', validationMiddleware.validateUser);
router.post('/users/signup', userController.signup);

router.post('/users/login', validationMiddleware.validateLogin);
router.post('/users/login', userController.login);

router.get('/users/:id', validationMiddleware.validateUserQuery);
router.get('/users/:id', userController.getUser);

module.exports = router;