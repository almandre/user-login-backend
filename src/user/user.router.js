const Router = require('koa-router');
const userController = require('./user.controller');

const router = new Router();

router.post('/users/signup', userController.signup.handler);
router.post('/users/signin', userController.signin.handler);
router.get('/users/:id', userController.getUser.handler);

module.exports = router;