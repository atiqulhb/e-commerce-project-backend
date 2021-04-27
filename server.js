const http = require('http');
const express = require('express');
const {keystone, apps} = require('./index.js');
const {initSubscriptionServer} = require("./lib/utils");
const cors = require('cors')


keystone
    .prepare({
        apps: apps,
        dev: process.env.NODE_ENV !== 'production',
    })
    .then(async ({middlewares}) => {

        await keystone.connect();
        const app = express();
        // app.use(cors())
        app.use(middlewares)

        const expressPlayground = require('graphql-playground-middleware-express').default
        app.get(
            '/',
            expressPlayground({
                endpoint: '/graphql',
                subscriptionEndpoint:'ws://localhost:8080/subscriptions',
            }),
        )

        const httpServer = http.createServer(app);


        httpServer.listen(8080, () => {
            console.log('listening on http://localhost:8080');
            initSubscriptionServer(httpServer,keystone);
        })
    });
