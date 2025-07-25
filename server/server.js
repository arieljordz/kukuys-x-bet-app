import dotenv from "dotenv";
dotenv.config(); 

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import betRoutes from "./routes/betRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import paymentAccountRoutes from './routes/paymentAccountRoutes.js';

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// ===== Middleware =====
app.use(cors({
  origin: process.env.BASE_URL, // e.g., http://localhost:5173
  credentials: true,            // Allow cookies
}));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("🚀 Backend API is running");
});

// ===== Routes =====
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/bets", betRoutes);
app.use("/api/transactions", transactionRoutes);
app.use('/api/payment-accounts', paymentAccountRoutes);

// Optional: Serve static files if you're storing images locally
// app.use("/uploads", express.static("uploads"));

// ===== Server Listen =====
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
