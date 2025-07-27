export const computeOdds = (
  match,
  bets,
  teamName,
  commission = 0.05,
  fallback = null
) => {
  const totalA = bets[match.teamA] || 0;
  const totalB = bets[match.teamB] || 0;

  const teamTotal = bets[teamName] || 0;
  const opponentTotal = teamName === match.teamA ? totalB : totalA;

  if (teamTotal === 0) return fallback;

  const rawOdds = opponentTotal / teamTotal;
  const finalOdds = 1 + rawOdds * (1 - commission); // same as computePayoutOdds logic
  return parseFloat(finalOdds.toFixed(2));
};

export const computePayout = (allBets, match, teamName, amount) => {
  const bets = allBets[match._id] || {};
  const odds = computeOdds(match, bets, teamName);
  return odds ? parseFloat(amount) * odds : 0;
};
