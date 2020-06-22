/* eslint-disable no-console */
const Koa = require('koa');
const bodyParser = require('koa-body');
const dotenv = require('dotenv');

const commons = require('./commons');
const userRouter = require('./user/user.router');

dotenv.config();
commons.db.connect(process.env.MONGODB_URI);

const app = new Koa();

app.use(bodyParser());
app.use(commons.error.format());
app.use(userRouter.routes());

const port = process.env.PORT;
const log = () => {
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log(`Running on port: ${port}`);
};

const server = app.listen(port, log);

module.exports = { server };