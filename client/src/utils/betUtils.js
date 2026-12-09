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

// Odds locked in on the match for the team this bet backed
export const getBetOdds = (bet) => {
  const m = bet?.match;
  if (!m || !bet.teamSelected) return null;
  if (bet.teamSelected === m.teamA) return m.teamAOdds ?? null;
  if (bet.teamSelected === m.teamB) return m.teamBOdds ?? null;
  return null;
};

export const getBetPayout = (bet) => {
  if (!bet?.amount) return 0;
  if (bet.status === "refunded") return bet.amount;
  const odds = getBetOdds(bet);
  return odds ? bet.amount * odds : 0;
};
