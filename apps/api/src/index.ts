import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/error.middleware";
import { notFoundHandler } from "./middleware/not-found.middleware";
import authRoutes from "./routes/auth.routes";
import projectRoutes from "./routes/project.routes";
import generationRoutes from "./routes/generation.routes";
import prdEditRoutes from "./routes/prd-edit.routes";
import subscriptionRoutes from "./routes/subscription.routes";
import { apiLimiter } from "./middleware/rate-limit.middleware";
import { requestIdMiddleware } from "./middleware/request-id.middleware";
import { logger } from "./utils/logger.util";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const API_VERSION = "v1";

// Trust proxy (required for rate limiting and real IPs behind proxies)
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Security middleware
app.use(
  helmet({
    referrerPolicy: { policy: "no-referrer" },
    crossOriginResourcePolicy: { policy: "same-site" },
    hsts: process.env.NODE_ENV === "production",
  }),
);

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);

// Request ID
app.use(requestIdMiddleware);

// Body parsing middleware
app.use("/api/subscription/webhooks/stripe", express.raw({ type: "application/json" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging middleware
app.use(
  morgan("combined", {
    stream: {
      write: (message) => {
        logger.info("http", { message: message.trim() });
      },
    },
  }),
);

// Health check endpoints
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", version: API_VERSION, timestamp: new Date().toISOString() });
});
app.get(`/api/${API_VERSION}/health`, (req, res) => {
  res.json({ status: "ok", version: API_VERSION, timestamp: new Date().toISOString() });
});

// API routes (versioned)
const apiV1 = express.Router();
apiV1.use(apiLimiter);
apiV1.use("/auth", authRoutes);
apiV1.use("/projects", projectRoutes);
apiV1.use("/generation", generationRoutes);
apiV1.use("/prd", prdEditRoutes);
apiV1.use("/subscription", subscriptionRoutes);

app.use(`/api/${API_VERSION}`, apiV1);
// Backward compatibility for existing clients
app.use("/api", apiV1);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info("server_started", {
    port: PORT,
    env: process.env.NODE_ENV || "development",
    apiVersion: API_VERSION,
  });
});

process.on("unhandledRejection", (reason) => {
  logger.error("unhandled_rejection", { reason });
});

process.on("uncaughtException", (error) => {
  logger.error("uncaught_exception", { message: error.message, stack: error.stack });
  process.exit(1);
});

export default app;
