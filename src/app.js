/* eslint-disable no-console */
const Koa = require('koa');
const bodyParser = require('koa-body');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const jsonError = require('./commons/json-error');
const userRouter = require('./user/user.router');

mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const app = new Koa();

app.use(bodyParser());
app.use(jsonError.format());
app.use(userRouter.routes());

const port = process.env.PORT;
const log = () => {
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log(`Running on port: ${port}`);
};

const server = app.listen(port, log);

module.exports = { server };