import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Session from "../models/Session.js"; 
import { RoleEnum } from "../enums/enums.js";

// Protect routes for authenticated users
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Unauthorized - No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Check if token exists in Session collection
    const session = await Session.findOne({ user: decoded.userId, token });
    if (!session) {
      return res.status(401).json({ message: "Session expired or invalid" });
    }

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("JWT verification failed:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Restrict routes to admin users only
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === RoleEnum.ADMIN) {
    return next();
  }
  return res.status(403).json({ message: "Access denied - Admins only" });
};
