// utils/oddsUtils.js

export const computePayoutOdds = (match, bets, teamName, commission = 0.05) => {
  const totalA = bets[match.teamA] || 0;
  const totalB = bets[match.teamB] || 0;

  const teamTotal = bets[teamName] || 0;
  const opponentTotal = teamName === match.teamA ? totalB : totalA;

  if (teamTotal === 0) return 0;

  const rawOdds = opponentTotal / teamTotal;
  const payoutOdds = 1 + rawOdds * (1 - commission); // Add base 1 to return original bet
  return parseFloat(payoutOdds.toFixed(2));
};
