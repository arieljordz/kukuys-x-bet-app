import User from "../models/User.js";
import Session from "../models/Session.js";
import bcrypt from "bcryptjs"; 
import jwt from "jsonwebtoken";
import { RoleEnum } from "../enums/enums.js";

// Generate JWT
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      isVerified: user.isVerified,
      wallet: user.wallet,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Google login or register (Token stored in DB session)
export const googleLogin = async (req, res) => {
  try {
    const { name, email, picture, password } = req.body;

    if (!email || !name) {
      return res.status(400).json({ message: "Name and email are required." });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        name,
        email,
        username: name,
        picture,
        password, // no hashing for now
        role: RoleEnum.USER,
      });

      await user.save();
    }

    const token = generateToken(user);

    // Save token to session DB
    await Session.create({ user: user._id, token });

    const { password: pw, ...userWithoutPassword } = user.toObject();

    res.status(200).json({ user: userWithoutPassword, token });
  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).json({ message: "Google login failed" });
  }
};

/**
 * Get Authenticated User Info
 */
export const getMe = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if token exists in sessions
    const session = await Session.findOne({ user: decoded.userId, token });
    if (!session) {
      return res.status(401).json({ message: "Session expired or invalid" });
    }

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error("getMe error:", err);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

/**
 * Logout User
 */
export const logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized: No token" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    await Session.deleteOne({ user: decoded.userId, token });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err);
    return res.status(500).json({ message: "Logout failed" });
  }
};

export const register = async (req, res) => {
  try {
    const { name, email, username, password, picture } = req.body;

    if (!name || !email || !username || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      username,
      password: hashedPassword,
      picture,
      role: RoleEnum.USER,
    });

    await user.save();

    const token = generateToken(user);
    await Session.create({ user: user._id, token });

    const { password: pw, ...userWithoutPassword } = user.toObject();
    res.status(201).json({ user: userWithoutPassword, token });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password || "");
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);
    await Session.create({ user: user._id, token });

    const { password: pw, ...userWithoutPassword } = user.toObject();
    res.status(200).json({ user: userWithoutPassword, token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed" });
  }
};

