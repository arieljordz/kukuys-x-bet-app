import mongoose from "mongoose";
import { RoleEnum } from "../enums/enums.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.USER,
    },
    picture: { type: String },
    password: { type: String },
    isVerified: { type: Boolean, default: true },
    wallet: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
