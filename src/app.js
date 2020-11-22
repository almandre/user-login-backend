/* eslint-disable no-console */
const Koa = require('koa');
const bodyParser = require('koa-body');
const config = require('./commons/config');

const commons = require('./commons');
const userRouter = require('./user/user.router');

commons.db.connect(config.MONGODB.URI);

const app = new Koa();

app.use(bodyParser());
app.use(commons.error.format());
app.use(userRouter.routes());

const port = process.env.PORT;
const log = () => {
    console.log(`Environment: ${config.ENV}`);
    console.log(`Running on port: ${config.PORT}`);
};

const server = app.listen(port, log);

module.exports = { server };