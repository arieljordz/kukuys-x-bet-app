import mongoose from "mongoose";
import { BetStatusEnum, ResultsEnum } from "../enums/enums.js";

const betSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true },
    teamSelected: { type: String, required: true },
    amount: { type: Number, required: true },
    commission: { type: Number, default: 0 },
    status: {
      type: String,
      enum: Object.values(BetStatusEnum),
      default: BetStatusEnum.PENDING,
    },
    isSettled: { type: Boolean, default: false },
    result: {
      type: String,
      enum: Object.values(ResultsEnum),
      default: null,
    },
    settledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Bet = mongoose.model("Bet", betSchema);
export default Bet;
