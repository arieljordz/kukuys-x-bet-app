import React from "react";
import { computeOdds } from "../../utils/betUtils";
import { formatCurrency } from "../../utils/formatUtils";

const MatchCard = ({ match, matchBets, onBetClick }) => {
  const isBettingOpen = match.status === "upcoming";
  const matchBetData = matchBets?.[match._id] || {};

  //   console.log("match._id:", match._id);
  //   console.log("matchBets:", matchBets);
  //   console.log("Data for this match:", matchBets[match._id]);

  return (
    <div className="col-md-8 mb-3 mt-3">
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white text-center">
          <h4 className="mb-0">
            {match.teamA} <span className="text-warning">vs</span> {match.teamB}
          </h4>
          <small>Best of {match.bestOf}</small>
        </div>

        <div className="card-body row text-center">
          {[match.teamA, match.teamB].map((team, index) => {
            const totalBet = matchBetData[team] || 0;
            const odds = computeOdds(match, matchBetData, team);

            return (
              <div
                key={team}
                className={`col-md-6 ${index === 0 ? "border-end" : ""}`}
              >
                <h5>{team}</h5>
                {(team === match.teamA
                  ? match.teamAPlayers
                  : match.teamBPlayers
                )?.map((player, i) => (
                  <p key={i} className="mb-0 text-muted small">
                    {player.name} - {player.role}
                  </p>
                ))}
                <p className="mt-3">
                  Total Bet: <strong>{formatCurrency(totalBet)}</strong>
                </p>
                <p>
                  Odds:{" "}
                  <strong>{odds ? odds.toFixed(2) : "Waiting for bets"}</strong>
                </p>
                <p className="text-muted small">
                  Bet ₱100 → Payout {odds ? formatCurrency(100 * odds) : "0.00"}
                </p>
                <button
                  className={`btn btn-${
                    index === 0 ? "success mb-2" : "danger mb-2"
                  } btn-block`}
                  onClick={() => onBetClick(match, team)}
                  disabled={!isBettingOpen}
                >
                  {isBettingOpen ? `Bet on ${team}` : "Betting Closed"}
                </button>
              </div>
            );
          })}
        </div>

        <div className="card-footer text-center">
          <small className="text-muted">
            Match starts at: {new Date(match.startTime).toLocaleString()}
          </small>
        </div>
      </div>
    </div>
  );
};

export default MatchCard;
