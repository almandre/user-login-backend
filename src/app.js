/* eslint-disable no-console */
const Koa = require('koa');
const bodyParser = require('koa-body');
const session = require('koa-session');
const { db, error, config } = require('./commons');
const userRouter = require('./user/user.router');

db.connect(config.MONGODB.URI);

const app = new Koa();

app.keys = config.APP.KEYS;
app.use(session(app));
app.use(bodyParser());
app.use(error.format());
app.use(userRouter.routes());

const port = config.APP.PORT;
const log = () => {
    console.log(`Environment: ${config.APP.NODE_ENV}`);
    console.log(`Running on port: ${port}`);
};

const server = app.listen(port, log);

module.exports = { server };
