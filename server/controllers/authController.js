import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { RoleEnum } from "../enums/enums.js";

// JWT generator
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

// Google login or register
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
        username: name, // Use name as username directly
        picture,
        password, // Store password as-is (no hashing for now)
        role: RoleEnum.USER,
      });

      await user.save();
    }

    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Remove password before sending response
    const { password: pw, ...userWithoutPassword } = user.toObject();

    res.status(200).json(userWithoutPassword);
  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).json({ message: "Google login failed" });
  }
};
/**
 * Get Authenticated User Info
 */
export const getMe = async (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decoded:", decoded);
    const user = await User.findById(decoded.userId).select("-password"); // exclude password

    if (!user) {
      res.clearCookie("token");
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

/**
 * Logout User
 */
export const logout = (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ message: "Failed to logout" });
  }
};
