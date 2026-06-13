const express = require("express");
const Prometheus = require('prom-client');
const dotenv = require("dotenv");
const body = require("body-parser");
const db = require("./models");
const path = require('path');
const parser = require("cookie-parser");
const cors = require("cors");
const http = require("http");
const logger = require("morgan");
dotenv.config({ path: "./config/.env" });



require("./models");

const app = express();
const server = http.createServer(app);

const socketServer = require('./socketServer');

const socketIO = require('socket.io')(server, {
  cors: {
    origin: process.env.REACT
  }
});
const { createAdapter } = require("@socket.io/redis-adapter");
const { createClient } = require("redis");
const redis = require("redis");



const pubClient = redis.createClient({ url: process.env.REDISURL });
const subClient = redis.createClient({url: process.env.REDISURL });
pubClient.connect()
  .then(() => console.log("connected"))
  .catch(err => console.log("\n\n\n\nERor", err));

// Handle errors if any
pubClient.on('error', (err) => {
  console.error('\n\n\n\n\nRedis pubClient error:', err);
});
subClient.on('error', (err) => {
  console.error('\n\n\n\n\nRedis subClient error:', err);
});

const adapter = createAdapter(pubClient, subClient);

socketIO.adapter(adapter);



app.use(express.json());
app.use(parser());
app.use(body.json());
app.use(
  cors({
    origin: process.env.CORSORIGIN,
  })
);
app.use(logger('dev'));
const httpRequestDurationMicroseconds = new Prometheus.Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.10, 5, 15, 50, 100, 200, 300, 400, 500]  // buckets for response time from 0.1ms to 500ms
});

app.use((req, res, next) => {
  res.locals.startEpoch = Date.now();
  next();
});

const userRoutes = require("./src/Routes/UserRoutes");
const biomarkerRoutes = require("./src/Routes/BiomarkerRoutes");
const testTypeRoutes = require("./src/Routes/TestTypeRoute");
const buildProduct = require("./src/Routes/BuildYourOwnRoutes");
const mainProduct = require("./src/Routes/MainProductRoutes");
const practitioner = require("./src/Routes/PractitionerRoutes");
const customer = require("./src/Routes/CustomerRoutes");
const order = require("./src/Routes/OrderRoutes");
const blogs = require("./src/Routes/BlogRoutes");
const healthProfile = require("./src/Routes/HealthProfileRoutes");
const category = require("./src/Routes/CategoryRoutes");
const public = require("./src/Routes/PublicRoutes");
const recommendation = require("./src/Routes/RecommendationRoutes");

app.use("/user", userRoutes);
app.use("/biomarker", biomarkerRoutes);
app.use("/testType", testTypeRoutes);
app.use("/product/build_your_own", buildProduct);
app.use("/product/main", mainProduct);
app.use("/practitioner", practitioner);
app.use("/category", category);
app.use("/customer", customer);
app.use("/order", order);
app.use("/blogs", blogs);
app.use("/health-profile", healthProfile);
app.use("/recommendation", recommendation);

app.use("/emitter", (req, res) => { socketServer.emitCustomEvent("kareem the tester") });
app.use("/public/biomarker/", public);

app.use(
  "/user-images",
  express.static(path.join(__dirname, "src", "assets", "Images"))
);

app.use(
  "/recommendation-images",
  express.static(path.join(__dirname, "src", "assets", "Images", "recommendation"))
);

app.use('/metrics', (req, res) => {
  res.set('Content-Type', Prometheus.register.contentType);
  Prometheus.register.metrics().then(metrics => {
    res.status(200).send(metrics);
  }).catch(error => {
    console.error('Error generating metrics:', error);
    res.status(500).send("Internal server error");
  });
});

// Runs after Each Request
app.use((req, res, next) => {
  const responseTimeInMs = Date.now() - res.locals.startEpoch;

  httpRequestDurationMicroseconds
    .labels(req.method, req.path, res.statusCode)
    .observe(responseTimeInMs);
  next();
});

app.use("*", (req, res) => {
  return res.status(404).json({ error: 'Requested Url Not Found' });
})

socketServer(socketIO);

// socketIO.on('connection', (socket) => {
//   socket.on('storeUserInfo', async ({ userId, email }) => {
//     try {
//       if (userId) {
//         await Customer.update({ socketId: socket.id }, { where: { id: userId } });
//       }
//     } catch (error) {
//       console.error('Error updating user socketId:', error);
//     }
//   });

//   socket.on('customerStatusChange', async ({ email, status, userId }) => {

//     const user = await Customer.findByPk(userId);
//     const socketId = user.socketId;

//     if (socketId) {
//       let message =
//         status === "ACTIVE"
//           ? "We are pleased to inform you that your account has been successfully activated."
//           : status === "INACTIVE"
//             ? "We regret to inform you that your account has been deactivated. If you have any questions or need assistance, please contact our support team. Thank you!"
//             : "";
//       socketIO.to(socketId).emit('notification', { status, message });
//     }
//   });

//   socket.on('OrderStatusChange', async ({ status, userId, name }) => {
//     const user = await Customer.findByPk(userId);
//     const socketId = user.socketId;
//     if (socketId) {
//       let message;
//       switch (status) {
//         case "CREATED":
//           message = `Your order has been successfully placed with the following invoice number: ${name}. We will process your order promptly. Thank you for choosing our services!`;
//           break;
//         case "IN PROGRESS":
//           message = `Your test ${name} is currently underway. Our team is diligently working on it. We'll keep you updated on the progress. Thank you for your cooperation.`;
//           break;
//         case "PENDING":
//           message = `Your test ${name} is currently under review. We will notify you as soon as there is an update on its status. Thank you for your patience.`;
//           break;
//         case "COMPLETED":
//           message = `We're pleased to inform you that your ${name} results have been successfully uploaded and are now available for review.`;
//           break;
//         default:
//           message = `New product notification`;
//       }

//       socketIO.to(socketId).emit('notification', { status, message });
//     }
//   });

//   socket.on('practitionerClientRelation', async ({ status, userId, practitionerName }) => {
//     const user = await Customer.findByPk(userId);
//     const socketId = user.socketId;
//     if (socketId) {
//       let message;
//       switch (status) {
//         case "REQUESTED":
//           message = `You have a new practitioner request from ${practitionerName}.`;
//           break;
//         default:
//           message = `New product notification`;
//       }

//       socketIO.to(socketId).emit('notification', { status, message });
//     }
//   });




//   socket.on('disconnect', async () => {
//     await Customer.update({ socketId: "" }, { where: { socketId: socket.id } });
//     console.log('🔥: A user disconnected');
//   });

// });

server.listen(process.env.PORT, () => {
  console.log(`SERVER STARTED ON ${process.env.PORT}`);
});


