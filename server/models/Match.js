import mongoose from "mongoose";
import { MatchStatusEnum, ResultsEnum } from "../enums/enums.js";

const matchSchema = new mongoose.Schema(
  {
    teamA: { type: String, required: true },
    teamB: { type: String, required: true },
    teamAPlayers: [
      {
        name: { type: String, required: true },
        role: { type: String, required: true },
      },
    ],
    teamBPlayers: [
      {
        name: { type: String, required: true },
        role: { type: String, required: true },
      },
    ],
    bestOf: { type: Number, required: true },
    teamAOdds: { type: Number, default: null },
    teamBOdds: { type: Number, default: null },
    startTime: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(MatchStatusEnum),
      default: MatchStatusEnum.UPCOMING,
    },
    result: {
      type: String,
      enum: Object.values(ResultsEnum),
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
