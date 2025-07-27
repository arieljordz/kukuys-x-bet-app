import Match from "../models/Match.js";
import Bet from "../models/Bet.js";
import User from "../models/User.js";
import { ResultsEnum, BetStatusEnum, MatchStatusEnum } from "../enums/enums.js";
import {
  handleUpcomingMatch,
  handleOngoingMatch,
  handleCompletedMatch,
} from "../utils/matchUtils.js";
import { verifyTokenAndGetUser } from "../utils/authUtils.js";

// @desc    Get all matches
// @route   GET /api/matches
export const getAllMatches = async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });
    res.status(200).json(matches);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch matches" });
  }
};

// @desc    Create a new match
// @route   POST /api/matches
export const createMatch = async (req, res) => {
  try {
    const user = await verifyTokenAndGetUser(req); // ✅ Manual protect
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden - Admins only" });
    }

    const { teamA, teamB, bestOf, startTime, isActive = true } = req.body;

    const match = new Match({
      teamA,
      teamB,
      bestOf,
      teamAOdds: null,
      teamBOdds: null,
      startTime,
      isActive,
    });

    await match.save();
    res.status(201).json(match);
  } catch (err) {
    res.status(400).json({
      message: "Failed to create match",
      error: err.message,
    });
  }
};

// @desc    Update match (including result and isActive)
// @route   PUT /api/matches/:id
export const updateMatchResult = async (req, res) => {
  try {
    const user = await verifyTokenAndGetUser(req);
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden - Admins only" });
    }

    const { teamA, teamB, bestOf, result, status, isActive } = req.body;
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: "Match not found" });

    let updatedMatch;

    switch (status) {
      case MatchStatusEnum.UPCOMING:
        updatedMatch = await handleUpcomingMatch(match, { teamA, teamB, bestOf, status, isActive });
        return res.status(200).json({ message: "Match updated (UPCOMING).", match: updatedMatch });

      case MatchStatusEnum.ONGOING:
        updatedMatch = await handleOngoingMatch(match, isActive);
        return res.status(200).json({ message: "Match is now ONGOING. Odds computed.", match: updatedMatch });

      case MatchStatusEnum.COMPLETED:
        updatedMatch = await handleCompletedMatch(match, result, isActive);
        return res.status(200).json({ message: "Match completed and bets settled.", match: updatedMatch });

      default:
        return res.status(400).json({ message: "Unhandled match status." });
    }
  } catch (err) {
    console.error("Error updating match result:", err);
    res.status(400).json({ message: "Failed to update match.", error: err.message });
  }
};

// Delete a match
export const deleteMatch = async (req, res) => {
  try {
    const user = await verifyTokenAndGetUser(req);
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden - Admins only" });
    }

    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    res.status(200).json({ message: "Match deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete match", error: err.message });
  }
};

// @desc    Get all active matches
// @route   GET /api/matches/active
export const getActiveMatches = async (req, res) => {
  try {
    const matches = await Match.find({
      isActive: true,
      status: { $in: ["upcoming", "ongoing"] },
    }).sort({ startTime: 1 });

    res.status(200).json(matches);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch active matches" });
  }
};
