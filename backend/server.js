import "./env.js";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import agentsRoutes from "./routes/agents.js";
import chatRoutes from "./routes/chat.js";
import webhookRoutes from "./routes/webhooks.js";
import { clerkAuthConfigured, maybeUseClerkMiddleware } from "./middleware/auth.js";
import { isDatabaseReady } from "./services/memoryStore.js";

const PORT = Number(process.env.PORT || 4000);
const app = express();

app.use(
  cors({
    credentials: true,
    origin: true,
  }),
);

app.use("/webhooks", webhookRoutes);
app.use(express.json({ limit: "1mb" }));
app.use(maybeUseClerkMiddleware);

app.get("/health", (_req, res) => {
  res.json({
    auth: clerkAuthConfigured ? "clerk" : "demo",
    database: isDatabaseReady() ? "mongodb" : "memory",
    status: "ok",
  });
});

app.use("/agents", agentsRoutes);
app.use("/chat", chatRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Something went wrong." });
});

async function start() {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("Connected to MongoDB.");
    } catch (error) {
      console.warn("MongoDB unavailable, falling back to in-memory storage.", error);
    }
  } else {
    console.warn("MONGODB_URI not set, using in-memory storage.");
  }

  app.listen(PORT, () => {
    console.log(`AgentHub API listening on http://localhost:${PORT}`);
  });
}

start();
