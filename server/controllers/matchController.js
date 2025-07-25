import Match from "../models/Match.js";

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
    const { teamA, teamB, bestOf, odds, startTime, isActive = true } = req.body;

    const match = new Match({
      teamA,
      teamB,
      bestOf,
      odds,
      startTime,
      isActive,
    });

    await match.save();
    res.status(201).json(match);
  } catch (err) {
    res.status(400).json({ message: "Failed to create match", error: err.message });
  }
};

// @desc    Update match (including result and isActive)
// @route   PUT /api/matches/:id
export const updateMatchResult = async (req, res) => {
  try {
    const { result, status, isActive } = req.body;

    const updatedMatch = await Match.findByIdAndUpdate(
      req.params.id,
      { result, status, isActive },
      { new: true }
    );

    if (!updatedMatch) {
      return res.status(404).json({ message: "Match not found" });
    }

    res.status(200).json(updatedMatch);
  } catch (err) {
    res.status(400).json({ message: "Failed to update match", error: err.message });
  }
};

// Delete a match
export const deleteMatch = async (req, res) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }
    res.status(200).json({ message: "Match deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete match" });
  }
};

// @desc    Get all active matches
// @route   GET /api/matches/active
export const getActiveMatches = async (req, res) => {
  try {
    const matches = await Match.find({ isActive: true, status: "upcoming" }).sort({ startTime: 1 });
    res.status(200).json(matches);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch active matches" });
  }
};
