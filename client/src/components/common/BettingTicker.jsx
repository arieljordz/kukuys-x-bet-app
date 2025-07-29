import React from "react";

const BettingTicker = ({ matches = [] }) => {
  const hasUpcoming = matches.some((m) => m.status === "upcoming");

  const message =
    matches.length === 0
      ? "📭 No upcoming match!"
      : hasUpcoming
      ? "🎯 Betting is now Open: place your bet!"
      : "⛔ Betting is now Closed";

  const bgColor =
    matches.length === 0
      ? "bg-secondary"
      : hasUpcoming
      ? "bg-success"
      : "bg-danger";

  return (
    <div className={`ticker-wrapper my-3 rounded text-white ${bgColor}`}>
      <div className="ticker">
        <div className="ticker-content">{message}</div>
      </div>
    </div>
  );
};

export default BettingTicker;
