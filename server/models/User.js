import mongoose from "mongoose";
import { RoleEnum } from "../enums/enums.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    username: { type: String, required: true, unique: true },
    password: { type: String },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.USER,
    },
    picture: { type: String },
    phone: { type: String },
    isVerified: { type: Boolean, default: true },
    wallet: { type: Number, default: 0, min: [0, "Amount must be positive"] },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
