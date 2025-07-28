import { BetStatusEnum, MatchStatusEnum, ResultsEnum } from "../enums/enums.js";
import Bet from "../models/Bet.js";
import User from "../models/User.js";
import { computePayoutOdds } from "./oddsUtils.js";

export const handleUpcomingMatch = async (match, data) => {
  const {
    teamA,
    teamB,
    teamAPlayers,
    teamBPlayers,
    bestOf,
    status,
    isActive,
  } = data;

  match.teamA = teamA;
  match.teamB = teamB;
  match.teamAPlayers = teamAPlayers || match.teamAPlayers;
  match.teamBPlayers = teamBPlayers || match.teamBPlayers;
  match.bestOf = bestOf;
  match.status = status;
  match.isActive = isActive;

  await match.save();
  return match;
};

export const handleOngoingMatch = async (match, isActive) => {
  const bets = await Bet.find({ match: match._id });

  const betTotals = {};
  for (const bet of bets) {
    const team = bet.teamSelected;
    betTotals[team] = (betTotals[team] || 0) + bet.amount;
  }

  match.teamAOdds = computePayoutOdds(match, betTotals, match.teamA);
  match.teamBOdds = computePayoutOdds(match, betTotals, match.teamB);
  match.status = MatchStatusEnum.ONGOING;
  match.isActive = isActive;

  await match.save();
  return match;
};

export const handleCompletedMatch = async (match, result, isActive, io) => {
  match.result = result;
  match.status = MatchStatusEnum.COMPLETED;
  match.isActive = isActive;
  await match.save();

  const winningTeamName =
    result === ResultsEnum.TEAM_A
      ? match.teamA
      : result === ResultsEnum.TEAM_B
      ? match.teamB
      : ResultsEnum.DRAW;

  const bets = await Bet.find({ match: match._id }).populate("user");

  const userWalletUpdates = new Map();
  const betUpdates = [];

  for (const bet of bets) {
    const { amount, commission, teamSelected, user } = bet;
    const odds = getCurrentOddsFromMatch(match, teamSelected);

    let betStatus = BetStatusEnum.LOST;
    let creditAmount = 0;

    if (result === ResultsEnum.DRAW) {
      betStatus = BetStatusEnum.REFUNDED;
      creditAmount = amount;
    } else if (teamSelected === winningTeamName) {
      betStatus = BetStatusEnum.WON;
      creditAmount = amount * odds - commission;
    }

    betUpdates.push({
      updateOne: {
        filter: { _id: bet._id },
        update: {
          $set: {
            status: betStatus,
            result: winningTeamName,
            isSettled: true,
            settledAt: new Date(),
          },
        },
      },
    });

    if (creditAmount > 0) {
      const userId = user._id.toString();
      const existing = userWalletUpdates.get(userId) || 0;
      userWalletUpdates.set(userId, existing + creditAmount);
    }
  }

  if (betUpdates.length > 0) {
    await Bet.bulkWrite(betUpdates);
  }

  const userUpdates = [];
  for (const [userId, amountToAdd] of userWalletUpdates.entries()) {
    userUpdates.push({
      updateOne: {
        filter: { _id: userId },
        update: { $inc: { wallet: amountToAdd } },
      },
    });
  }

  if (userUpdates.length > 0) {
    await User.bulkWrite(userUpdates);

    // Emit wallet updates via socket after DB update
    for (const [userId] of userWalletUpdates.entries()) {
      const updatedUser = await User.findById(userId).select("wallet");
      if (updatedUser) {
        // ✅ Emit socket event to notify frontend about wallet update
        if (global.io) {
          global.io.emit("walletUpdated", {
            userId: updatedUser._id.toString(),
            newBalance: updatedUser.wallet,
          });
        }
      }
    }
  }

  return match;
};

export const getCurrentOddsFromMatch = (match, teamSelected) => {
  if (!match || !teamSelected) return null;

  const normalizedSelected = teamSelected.trim().toLowerCase();
  const normalizedTeamA = match.teamA?.trim().toLowerCase();
  const normalizedTeamB = match.teamB?.trim().toLowerCase();

  if (normalizedSelected === normalizedTeamA) return match.teamAOdds;
  if (normalizedSelected === normalizedTeamB) return match.teamBOdds;

  return null;
};
