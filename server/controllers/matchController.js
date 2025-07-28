import Match from "../models/Match.js";
import { MatchStatusEnum } from "../enums/enums.js";
import {
  handleUpcomingMatch,
  handleOngoingMatch,
  handleCompletedMatch,
} from "../utils/matchUtils.js";

// Get all matches
export const getAllMatches = async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });
    res.status(200).json(matches);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch matches" });
  }
};

// Create a new match (admin only)
export const createMatch = async (req, res) => {
  try {
    const {
      teamA,
      teamB,
      teamAPlayers,
      teamBPlayers,
      bestOf,
      startTime,
      isActive = true,
    } = req.body;

    const match = new Match({
      teamA,
      teamB,
      teamAPlayers,
      teamBPlayers,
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

// Update match result/status/isActive (admin only)
export const updateMatchResult = async (req, res) => {
  try {
    const {
      teamA,
      teamB,
      teamAPlayers,
      teamBPlayers,
      bestOf,
      result,
      status,
      isActive,
    } = req.body;

    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: "Match not found" });

    let updatedMatch;

    switch (status) {
      case MatchStatusEnum.UPCOMING:
        updatedMatch = await handleUpcomingMatch(match, {
          teamA,
          teamB,
          teamAPlayers,
          teamBPlayers,
          bestOf,
          status,
          isActive,
        });
        return res
          .status(200)
          .json({ message: "Match updated (UPCOMING)", match: updatedMatch });

      case MatchStatusEnum.ONGOING:
        updatedMatch = await handleOngoingMatch(match, isActive);
        return res.status(200).json({
          message: "Match is now ONGOING. Odds computed.",
          match: updatedMatch,
        });

      case MatchStatusEnum.COMPLETED:
        updatedMatch = await handleCompletedMatch(match, result, isActive);
        return res.status(200).json({
          message: "Match completed and bets settled.",
          match: updatedMatch,
        });

      default:
        return res.status(400).json({ message: "Invalid match status." });
    }
  } catch (err) {
    console.error("Error updating match:", err);
    res.status(400).json({ message: "Failed to update match.", error: err.message });
  }
};

// Delete a match (admin only)
export const deleteMatch = async (req, res) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    res.status(200).json({ message: "Match deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete match", error: err.message });
  }
};

// Get all active matches
export const getActiveMatches = async (req, res) => {
  try {
    const matches = await Match.find({
      isActive: true,
      status: { $in: [MatchStatusEnum.UPCOMING, MatchStatusEnum.ONGOING] },
    }).sort({ startTime: 1 });

    res.status(200).json(matches);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch active matches" });
  }
};
