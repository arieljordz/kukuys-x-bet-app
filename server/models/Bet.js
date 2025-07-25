import mongoose from "mongoose";
import { BetStatusEnum } from "../enums/enums.js";

const betSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
    },
    teamSelected: { type: String, required: true },
    amount: { type: Number, required: true },
    odds: { type: Number, required: true },
    potentialPayout: { type: Number, required: true },
    status: {
      type: String,
      enum: Object.values(BetStatusEnum),
      default: BetStatusEnum.PENDING,
    },
  },
  { timestamps: true }
);

const Bet = mongoose.model("Bet", betSchema);
export default Bet;
