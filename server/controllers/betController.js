import Bet from "../models/Bet.js";
import Match from "../models/Match.js";
import User from "../models/User.js";

// 📌 Place a new bet
export const placeBet = async (req, res) => {
  try {
    const { matchId, team, amount } = req.body;
    const userId = req.user._id;

    // 1. Validate match
    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ message: "Match not found" });

    // 2. Only allow bets if match is upcoming
    if (match.status !== "upcoming") {
      return res.status(400).json({ message: "Betting is closed for this match" });
    }

    // 3. Validate team
    if (![match.teamA, match.teamB].includes(team)) {
      return res.status(400).json({ message: "Invalid team selection" });
    }

    // 4. Validate user and wallet balance
    const user = await User.findById(userId).select("wallet");
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.wallet < amount) {
      return res.status(400).json({ message: "Insufficient wallet balance" });
    }

    // 5. Save the bet (no odds saved)
    const bet = await Bet.create({
      user: userId,
      match: match._id,
      teamSelected: team,
      amount,
      commission: 0,
      status: "pending",
    });

    // 6. Deduct wallet
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { wallet: -amount } },
      { new: true, select: "wallet" }
    );

    // 7. Emit updated team totals (for live odds calculation on frontend)
    const totalBets = await Bet.aggregate([
      { $match: { match: match._id } },
      { $group: { _id: "$teamSelected", total: { $sum: "$amount" } } },
    ]);

    const totalTeamA = totalBets.find((b) => b._id === match.teamA)?.total || 0;
    const totalTeamB = totalBets.find((b) => b._id === match.teamB)?.total || 0;

    global.io.to(`match-${match._id}`).emit("new-bet", {
      matchId: match._id,
      team,
      amount,
      totalTeamA,
      totalTeamB,
    });

    // 8. Emit updated wallet
    global.io.to(userId.toString()).emit("walletUpdated", {
      wallet: updatedUser.wallet,
    });

    // 9. Respond
    return res.status(201).json({
      message: "Bet placed successfully",
      bet,
    });

  } catch (error) {
    console.error("Bet placement error:", error);
    return res.status(400).json({ message: "Bet placement failed" });
  }
};

// 📌 Get all bets by current user
export const getUserBets = async (req, res) => {
  try {
    const userId = req.user._id;

    const bets = await Bet.find({ user: userId })
      .populate({
        path: "match",
      })
      .sort({ createdAt: -1 });

    const matchIds = bets.map((bet) => bet.match?._id).filter(Boolean);

    // Pre-fetch total bets for all matchIds
    const aggregatedTotals = await Bet.aggregate([
      { $match: { match: { $in: matchIds } } },
      {
        $group: {
          _id: { match: "$match", teamSelected: "$teamSelected" },
          total: { $sum: "$amount" },
        },
      },
    ]);

    // Transform aggregated totals into a lookup
    const totalsByMatch = {};
    for (const agg of aggregatedTotals) {
      const matchId = agg._id.match.toString();
      const team = agg._id.teamSelected;
      if (!totalsByMatch[matchId]) totalsByMatch[matchId] = {};
      totalsByMatch[matchId][team] = agg.total;
    }

    const MIN_ODDS = 1.05;

    const formattedBets = bets.map((bet) => {
      const match = bet.match;
      const matchId = match?._id?.toString();
      const teamSelected = bet.teamSelected;

      const totals = totalsByMatch[matchId] || {};
      const totalTeamA = totals[match.teamA] || 0;
      const totalTeamB = totals[match.teamB] || 0;

      let odds;
      if (teamSelected === match.teamA) {
        odds = totalTeamB / totalTeamA;
      } else {
        odds = totalTeamA / totalTeamB;
      }

      odds = isFinite(odds) ? Math.max(parseFloat(odds.toFixed(2)), MIN_ODDS) : MIN_ODDS;

      return {
        _id: bet._id,
        user: bet.user,
        match,
        teamSelected,
        amount: bet.amount,
        odds, // dynamically calculated
        commission: bet.commission,
        status: bet.status,
        isSettled: bet.isSettled,
        result: bet.result,
        settledAt: bet.settledAt,
        createdAt: bet.createdAt,
        updatedAt: bet.updatedAt,
      };
    });

    res.status(200).json(formattedBets);
  } catch (err) {
    console.error("Error fetching user bets:", err);
    res.status(500).json({ message: "Failed to get bet history" });
  }
};

// 📌 Get all bets for a given match
export const getBetsByMatch = async (req, res) => {
  try {
    const { matchId } = req.params;
    const bets = await Bet.find({ match: matchId })
      .populate("user", "username")
      .sort({ createdAt: -1 });
    res.status(200).json(bets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch bets" });
  }
};
