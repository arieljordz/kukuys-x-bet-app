import mongoose from "mongoose";
import { TransactionStatusEnum, TransactionTypeEnum } from "../enums/enums.js";

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: Object.values(TransactionTypeEnum),
      required: true,
    },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: Object.values(TransactionStatusEnum),
      default: TransactionStatusEnum.PENDING,
    },
    reference: { type: String },
    
    // ✅ Proof of payment
    proofImage: { type: String },
    proofImageId: { type: String }, // 🔥 This enables Cloudinary deletion later

    // ✅ Withdrawal/Deposit Details
    paymentDetails: {
      accountNumber: String,
      paymentType: String, // GCash, PayMaya, Bank Transfer, etc.
      bankName: String, // Optional unless Bank Transfer
    },

    // ✅ Verification fields
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    verifiedAt: { type: Date },
    remarks: { type: String },
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
