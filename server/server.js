import "./config/env.js"; // must be first: loads .env.<environment>

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import connectDB from "./config/db.js";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import betRoutes from "./routes/betRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import paymentAccountRoutes from './routes/paymentAccountRoutes.js';

// ===== Initialize Express App =====
const app = express();
const server = http.createServer(app); // 👈 Create HTTP server for socket.io

// ===== Initialize Socket.io =====
const io = new Server(server, {
  cors: {
    origin: process.env.BASE_URL, // e.g., http://localhost:5173
    credentials: true,
  },
});

// Make socket accessible globally (for use in controllers)
global.io = io;

// ===== Connect to MongoDB =====
connectDB();

// ===== Middleware =====
app.use(cors({
  origin: process.env.BASE_URL,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== Default Route =====
app.get("/", (req, res) => {
  res.send("🚀 Backend API is running");
});

// ===== API Routes =====
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/bets", betRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/payment-accounts", paymentAccountRoutes);

// ===== Socket.io Events =====
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);

  socket.on("join-match", (matchId) => {
    const room = `match-${matchId}`;
    socket.join(room);
    console.log(`📥 ${socket.id} joined room ${room}`);
  });

  socket.on("leave-match", (matchId) => {
    const room = `match-${matchId}`;
    socket.leave(room);
    console.log(`📤 ${socket.id} left room ${room}`);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

// ===== Server Listen =====
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
