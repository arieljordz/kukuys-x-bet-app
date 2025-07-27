import User from "../models/User.js";
import Session from "../models/Session.js";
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

