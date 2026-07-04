import "dotenv/config";

import express from "express";
import http from "http";

import { connectDB } from "./clients/db";

import { configureExpress } from "./config/express";
import { startServer } from "./config/server";
import { registerShutdownHandlers } from "./config/shutdown";
import { seedRootAdmin } from "@config/seedRootAdmin";
import { configureWebSocket } from "@config/websocket";
import { startWorkers } from "@config/worker";
import { recoverStaleSessions } from "@config/recoverStaleSessions";

const app = express();

const server = http.createServer(app);

bootstrap();

async function bootstrap(): Promise<void> {
  try {
    await connectDB();
    await seedRootAdmin();
    await recoverStaleSessions(); 
    configureExpress(app);
    configureWebSocket(server);
    startWorkers();
    
    startServer(server);
    registerShutdownHandlers(server);
  } catch (error) {
    console.error("❌ Failed to bootstrap application:", error);

    process.exit(1);
  }
}
