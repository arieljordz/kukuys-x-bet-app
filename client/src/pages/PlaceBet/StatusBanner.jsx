import React from "react";
import { isBettingOpen } from "../../utils/matchUtils";

/** Fixed (non-scrolling) betting status shown above the match list. */
const StatusBanner = ({ matches = [] }) => {
  if (matches.length === 0) return null;

  const openCount = matches.filter(isBettingOpen).length;
  const open = openCount > 0;

  return (
    <div className={`kx-banner ${open ? "is-open" : "is-closed"}`} role="status">
      <i className={`fas ${open ? "fa-bolt" : "fa-lock"}`} aria-hidden="true"></i>
      <div>
        <strong>{open ? "Betting is open" : "Betting is closed"}</strong>
        <div className="small">
          {open
            ? `${openCount} match${openCount > 1 ? "es" : ""} taking bets. Tap a team's odds to bet.`
            : "No matches are taking bets right now. Check back soon."}
        </div>
      </div>
    </div>
  );
};

export default StatusBanner;
