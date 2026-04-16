import { Server } from "http";
import app from "./app";
import config from "./app/config";
import { prisma } from "./app/shared/prisma";

async function bootstrap() {
  let server: Server;

  try {
    // Verify DB connection
    await prisma.$connect();
    console.log("✅ Database connected.");

    server = app.listen(config.port, () => {
      console.log(`🚀 Server running on http://localhost:${config.port}`);
      console.log(`📦 Environment: ${config.node_env}`);
    });

    const shutdown = (signal: string) => {
      console.log(`\n${signal} received — shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        console.log("Database disconnected. Server closed.");
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT",  () => shutdown("SIGINT"));

    process.on("unhandledRejection", (reason) => {
      console.error("Unhandled Rejection:", reason);
      server.close(() => process.exit(1));
    });

    process.on("uncaughtException", (error) => {
      console.error("Uncaught Exception:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("❌ Server startup failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

bootstrap();
