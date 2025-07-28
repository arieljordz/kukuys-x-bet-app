import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true }, // e.g. 'withdrawal_request'
    message: { type: String, required: true },
    referenceId: { type: mongoose.Schema.Types.ObjectId }, // Link to transaction
    forAdmin: { type: Boolean, default: false },
    isRead: { type: Boolean, default: false },
    icon: { type: String },
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
