import express from "express";
import { createServer as createViteServer } from "vite";
import { createProxyMiddleware } from "http-proxy-middleware";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;
  const OPENCLAW_PORT = 18789;

  let openclawReady = false;
  let openclawError: string | null = null;

  // 1. Run OpenClaw Onboarding (Non-interactive)
  console.log("Starting OpenClaw onboarding...");
  const onboard = spawn("npx", [
    "openclaw",
    "onboard",
    "--non-interactive",
    "--accept-risk",
    "--gemini-api-key", process.env.GEMINI_API_KEY || "",
    "--gateway-port", OPENCLAW_PORT.toString(),
    "--skip-channels",
    "--skip-daemon",
    "--skip-ui"
  ]);

  onboard.stdout.on("data", (data) => console.log(`[OpenClaw Onboard] ${data}`));
  onboard.stderr.on("data", (data) => console.error(`[OpenClaw Onboard Error] ${data}`));

  onboard.on("close", (code) => {
    console.log(`OpenClaw onboarding finished with code ${code}`);
    
    // 2. Start OpenClaw Gateway
    console.log("Starting OpenClaw gateway...");
    const gateway = spawn("npx", ["openclaw", "gateway", "--port", OPENCLAW_PORT.toString()]);

    gateway.stdout.on("data", (data) => {
      const output = data.toString();
      console.log(`[OpenClaw Gateway] ${output}`);
      if (output.includes("Gateway is running")) {
        openclawReady = true;
      }
    });

    gateway.stderr.on("data", (data) => console.error(`[OpenClaw Gateway Error] ${data}`));
    
    gateway.on("close", (code) => {
      console.error(`OpenClaw gateway exited with code ${code}`);
      openclawReady = false;
      openclawError = "Gateway exited unexpectedly.";
    });
  });

  // API to check status
  app.get("/api/status", (req, res) => {
    res.json({ ready: openclawReady, error: openclawError });
  });

  // Proxy OpenClaw Console and WebSocket
  // Note: OpenClaw console usually lives at root of its port
  // We'll proxy /console to OpenClaw root, and handle assets
  const openclawProxy = createProxyMiddleware({
    target: `http://localhost:${OPENCLAW_PORT}`,
    changeOrigin: true,
    ws: true,
    pathRewrite: {
      '^/console': '/', // rewrite path
    },
    on: {
        error: (err, req, res) => {
            console.error("Proxy Error:", err);
        }
    }
  });

  // We need to proxy static assets that OpenClaw might request from root
  // This is tricky if we also have a Vite app.
  // Let's try to proxy everything EXCEPT our Vite app routes.
  
  app.use("/console", openclawProxy);
  // OpenClaw might use /api, /ws, /assets etc.
  app.use("/ws", openclawProxy);
  app.use("/api/v1", openclawProxy); // OpenClaw API

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch(console.error);
