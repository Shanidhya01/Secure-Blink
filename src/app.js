const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const apiLimiter = require("./middleware/rateLimiter");
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*"
  })
);

app.use(morgan("dev"));

app.use(express.json());

app.use("/api", apiLimiter);

app.use("/api", routes);


app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});


app.use(errorHandler);

module.exports = app;
