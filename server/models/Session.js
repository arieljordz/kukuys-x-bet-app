// models/Session.js
import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    token: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: "7d" }, // auto-expire after 7 days
  },
  { timestamps: true }
);

const Session = mongoose.model("Session", sessionSchema);
export default Session;
