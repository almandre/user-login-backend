/* eslint-disable no-console */
const Koa = require('koa');
const bodyParser = require('koa-body');
const session = require('koa-session');
const { db, error, config } = require('./commons');
const userRouter = require('./user/user.router');

db.connect(config.MONGODB.URI);

const app = new Koa();

app.keys = config.KEYS;
app.use(session(app));

app.use(bodyParser());
app.use(error.format());
app.use(userRouter.routes());

const port = process.env.PORT;
const log = () => {
    console.log(`Environment: ${config.ENV}`);
    console.log(`Running on port: ${config.PORT}`);
};

const server = app.listen(port, log);

module.exports = { server };
