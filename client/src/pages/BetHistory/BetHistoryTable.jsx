import React from "react";
import { formatCurrency } from "../../utils/formatUtils";

const BetHistoryTable = ({ bets = [] }) => {
  console.log("bets:", bets);

  const formatDateTime = (dateTime) => {
    if (!dateTime) return "N/A";
    const date = new Date(dateTime);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  const renderStatusBadge = (status) => {
    const colorMap = {
      won: "success",
      lost: "danger",
      pending: "warning",
      refunded: "info",
    };

    const color = colorMap[status?.toLowerCase()] || "secondary";

    return (
      <span className={`badge rounded-pill text-bg-${color}`}>
        {status?.toUpperCase() || "UNKNOWN"}
      </span>
    );
  };

  const getCurrentOdds = (bet) => {
    const match = bet?.match;
    const teamSelected = bet?.teamSelected;

    if (!match || !teamSelected) return null;

    const { teamA, teamB, teamAOdds, teamBOdds } = match;

    console.log("match:", match);
    console.log("teamSelected:", teamSelected);
    console.log("teamA:", teamA);
    console.log("teamB:", teamB);
    console.log("teamAOdds:", teamAOdds);
    console.log("teamBOdds:", teamBOdds);
    if (teamSelected === teamA) return teamAOdds ?? null;
    if (teamSelected === teamB) return teamBOdds ?? null;

    return null;
  };

  const computeWinnings = (bet) => {
    const match = bet?.match;
    const teamSelected = bet?.teamSelected;
    const amount = bet?.amount;
    const status = bet?.status;

    if (!match || !teamSelected || !amount) return 0;

    const odds = getCurrentOdds(bet);
    if (!odds) return 0;

    if (status === "refunded") return amount;

    return amount * odds;
  };

  const getWinnerTeamName = (bet) => {
    const match = bet?.match;
    if (!match || !match.result) return "UNKNOWN";
    return match[match.result] || "UNKNOWN";
  };

  const renderRows = () => {
    if (bets.length === 0) {
      return (
        <tr>
          <td colSpan="9" className="text-center text-muted py-3">
            No bets found.
          </td>
        </tr>
      );
    }

    return bets.map((bet, index) => {
      const odds = getCurrentOdds(bet);

      return (
        <tr key={bet._id}>
          <td className="text-center align-middle">{index + 1}</td>
          <td className="text-center align-middle">
            {bet.match ? `${bet.match.teamA} vs ${bet.match.teamB}` : "N/A"}
          </td>
          <td className="text-center align-middle">{bet.teamSelected}</td>
          <td className="text-center align-middle">
            {formatCurrency(bet.amount)}
          </td>
          <td className="text-center align-middle">
            {odds ? odds.toFixed(2) : "N/A"}
          </td>
          <td className="text-center align-middle">{getWinnerTeamName(bet)}</td>
          <td className="text-center align-middle">
            {renderStatusBadge(bet.status)}
          </td>
          <td className="text-center align-middle">
            {formatCurrency(computeWinnings(bet))}
          </td>
          <td className="text-center align-middle">
            {formatDateTime(bet.createdAt)}
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title mb-0">Bet History</h3>
      </div>

      <div className="card-body table-responsive p-0">
        <table className="table table-bordered table-hover mb-0">
          <thead className="thead-light">
            <tr>
              <th className="text-center" style={{ width: "40px" }}>
                #
              </th>
              <th className="text-center">Match</th>
              <th className="text-center">Wagered Team</th>
              <th className="text-center">Bet</th>
              <th className="text-center">Odds</th>
              <th className="text-center">Match Winner</th>
              <th className="text-center">Status</th>
              <th className="text-center">Possible Payout</th>
              <th className="text-center">Placed At</th>
            </tr>
          </thead>
          <tbody>{renderRows()}</tbody>
        </table>
      </div>
    </div>
  );
};

export default BetHistoryTable;
