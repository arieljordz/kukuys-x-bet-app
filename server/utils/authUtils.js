import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const verifyTokenAndGetUser = async (req) => {
  const token = req.cookies.token;
  if (!token) throw new Error("Unauthorized - No token");

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.userId).select("-password");
  if (!user) throw new Error("Unauthorized - User not found");

  return user;
};
