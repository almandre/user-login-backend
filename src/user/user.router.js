const Router = require('koa-router');
const userController = require('./user.controller');

const router = new Router();

router.post('/users/signup', userController.signup);
router.post('/users/login', userController.login);
router.get('/users/:id', userController.getUser);

module.exports = router;