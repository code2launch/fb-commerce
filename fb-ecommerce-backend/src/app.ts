import express, { Application, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import config from "./app/config";
import router from "./app/routers";
import globalErrorHandler from "./app/middlewares/globalErrorHandler";
import notFound from "./app/middlewares/notFound";

const app: Application = express();

// CORS
app.use(
  cors({
    origin: config.frontend_url,
    credentials: true,
  })
);

// HTTP request logger (dev only)
if (config.node_env === "development") {
  app.use(morgan("dev"));
}

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use("/api/v1", router);

// Health check
app.get("/", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "FB-Ecommerce API is running 🚀",
    environment: config.node_env,
    uptime: process.uptime().toFixed(2) + "s",
    timestamp: new Date().toISOString(),
  });
});

// 404 & global error handler
app.use(notFound);
app.use(globalErrorHandler);

export default app;
