import mongoose from "mongoose";
import { MatchStatusEnum } from "../enums/enums.js";

const matchSchema = new mongoose.Schema(
  {
    teamA: { type: String, required: true },
    teamB: { type: String, required: true },
    bestOf: { type: Number, required: true },
    odds: {
      teamA: { type: Number, required: true },
      teamB: { type: Number, required: true },
    },
    startTime: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(MatchStatusEnum),
      default: MatchStatusEnum.UPCOMING,
    },
    result: {
      type: String,
      enum: ["teamA", "teamB", "draw", null],
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Match = mongoose.model("Match", matchSchema);
export default Match;
