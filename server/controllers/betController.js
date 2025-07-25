import Bet from "../models/Bet.js";
import Match from "../models/Match.js";
import User from "../models/User.js";

// Place a new bet
export const placeBet = async (req, res) => {
  try {
    const { matchId, team, amount } = req.body;
    const userId = req.user.userId;

    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ message: "Match not found" });

    const odds = team === match.teamA ? match.odds.teamA : match.odds.teamB;
    const potentialPayout = amount * odds;

    const bet = new Bet({
      user: userId,
      match: matchId,
      teamSelected: team,
      amount,
      odds,
      potentialPayout,
    });

    await bet.save();

    // Deduct balance
    await User.findByIdAndUpdate(userId, { $inc: { balance: -amount } });

    res.status(201).json({
      message: "Bet placed successfully",
      bet,
      potentialPayout,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Bet placement failed" });
  }
};

// Get user bets
export const getUserBets = async (req, res) => {
  try {
    const userId = req.user.userId;
    const bets = await Bet.find({ user: userId }).populate("match").sort({ createdAt: -1 });
    res.status(200).json(bets);
  } catch (err) {
    res.status(500).json({ message: "Failed to get bet history" });
  }
};

// Get Bets by Match
export const getBetsByMatch = async (req, res) => {
  try {
    const { matchId } = req.params;
    const bets = await Bet.find({ match: matchId }).populate("user", "username");
    res.json(bets);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch bets" });
  }
};