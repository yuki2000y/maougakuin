import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { Server as SocketIOServer } from "socket.io";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

// Socket.ioセッション管理
const socketSessions = new Map<string, { sessionId: number; userId: number; socketId: string }>();

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Socket.io event handlers
  io.on("connection", (socket) => {
    console.log(`[Socket.io] User connected: ${socket.id}`);

    // セッションに参加
    socket.on("join-session", (data: { sessionId: number; userId: number }) => {
      const sessionKey = `session-${data.sessionId}`;
      socketSessions.set(socket.id, { ...data, socketId: socket.id });
      socket.join(sessionKey);
      console.log(`[Socket.io] User ${data.userId} joined session ${data.sessionId}`);
      io.to(sessionKey).emit("user-joined", { userId: data.userId });
    });

    // ストーリーアクション送信
    socket.on(
      "story-action",
      (data: { sessionId: number; userId: number; action: string }) => {
        const sessionKey = `session-${data.sessionId}`;
        io.to(sessionKey).emit("story-action-received", {
          userId: data.userId,
          action: data.action,
        });
      }
    );

    // ストーリー更新
    socket.on(
      "story-update",
      (data: {
        sessionId: number;
        story: string;
        location: string;
        choices: Array<{ text: string; description: string }>;
      }) => {
        const sessionKey = `session-${data.sessionId}`;
        io.to(sessionKey).emit("story-updated", {
          story: data.story,
          location: data.location,
          choices: data.choices,
        });
      }
    );

    // セッションから離脱
    socket.on("leave-session", (data: { sessionId: number; userId: number }) => {
      const sessionKey = `session-${data.sessionId}`;
      socketSessions.delete(socket.id);
      socket.leave(sessionKey);
      console.log(`[Socket.io] User ${data.userId} left session ${data.sessionId}`);
      io.to(sessionKey).emit("user-left", { userId: data.userId });
    });

    socket.on("disconnect", () => {
      const session = socketSessions.get(socket.id);
      if (session) {
        const sessionKey = `session-${session.sessionId}`;
        socketSessions.delete(socket.id);
        io.to(sessionKey).emit("user-disconnected", { userId: session.userId });
      }
      console.log(`[Socket.io] User disconnected: ${socket.id}`);
    });
  });

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
