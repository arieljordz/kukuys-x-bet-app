import mongoose from "mongoose";

const walletLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["credit", "debit"], required: true },
    amount: { type: Number, required: true },
    beforeBalance: { type: Number, required: true },
    afterBalance: { type: Number, required: true },
    reference: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      required: true,
    },
    remarks: { type: String },
  },
  { timestamps: true }
);

const WalletLog = mongoose.model("WalletLog", walletLogSchema);
export default WalletLog;
