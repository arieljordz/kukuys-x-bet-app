// models/PaymentAccount.js
import mongoose from "mongoose";
import { StatusEnum, PaymentAccountEnum } from "../enums/enums.js";

const paymentAccountSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: true,
      enum: Object.values(PaymentAccountEnum),
    },
    accountName: {
      type: String,
      required: true,
    },
    accountNumber: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: Object.values(StatusEnum),
      default: StatusEnum.ACTIVE,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("PaymentAccount", paymentAccountSchema);
