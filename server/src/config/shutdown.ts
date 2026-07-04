import http from "http";

import { closeMongoCheckpointer } from "@orchestrator/langgraph/checkpointer";

export function registerShutdownHandlers(
  server: http.Server,
): void {
  process.on("SIGINT", () => {
    void gracefulShutdown(server, "SIGINT");
  });

  process.on("SIGTERM", () => {
    void gracefulShutdown(server, "SIGTERM");
  });
}

async function gracefulShutdown(
  server: http.Server,
  signal: string,
): Promise<void> {
  console.log(`\n⚠️ Received ${signal}. Shutting down...`);

  try {
    await closeMongoCheckpointer();

    server.close(() => {
      console.log("✅ Server closed successfully");

      process.exit(0);
    });
  } catch (error) {
    console.error(
      "❌ Error during graceful shutdown:",
      error,
    );

    process.exit(1);
  }
}