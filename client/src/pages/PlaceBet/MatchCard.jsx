import React, { useState } from "react";
import { Collapse } from "react-bootstrap";
import { computeOdds } from "../../utils/betUtils";
import { formatCurrency } from "../../utils/formatUtils";
import {
  getMatchState,
  isBettingOpen,
  formatCountdown,
  formatMatchTime,
} from "../../utils/matchUtils";

const OddsButton = ({ side, team, odds, pool, open, onClick }) => (
  <button
    type="button"
    className={`kx-odds-btn kx-odds-${side}`}
    onClick={onClick}
    disabled={!open}
    aria-label={
      open
        ? `Bet on ${team}. Odds ${odds ? odds.toFixed(2) : "not set yet"}. Pool ${formatCurrency(pool)}`
        : `${team}. Betting closed`
    }
  >
    <span className="kx-odds-team">{team}</span>
    <span className="kx-odds-value">{odds ? odds.toFixed(2) : "—"}</span>
    <span className="kx-odds-pool">
      {pool > 0 ? `${formatCurrency(pool)} pool` : "No bets yet"}
    </span>
  </button>
);

const Lineup = ({ team, players = [] }) => (
  <div>
    <div className="fw-semibold mb-1">{team}</div>
    {players.length ? (
      <ul className="list-unstyled mb-0 small">
        {players.map((p, i) => (
          <li key={i} className="d-flex justify-content-between gap-2">
            <span>{p.name}</span>
            <span className="text-muted">{p.role}</span>
          </li>
        ))}
      </ul>
    ) : (
      <div className="small text-muted">No lineup posted</div>
    )}
  </div>
);

const MatchCard = ({ match, matchBets, onBetClick, now }) => {
  const [showLineup, setShowLineup] = useState(false);
  const bets = matchBets?.[match._id] || {};
  const open = isBettingOpen(match);
  const state = getMatchState(match);
  const lineupId = `lineup-${match._id}`;

  return (
    <article className="kx-match card" aria-labelledby={`match-${match._id}`}>
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-2 gap-2">
          <span className={`badge rounded-pill text-bg-${state.variant} kx-state-badge`}>
            <i className={`${state.icon} me-1`} aria-hidden="true"></i>
            {state.label}
          </span>
          <span className="small text-muted">Best of {match.bestOf}</span>
        </div>

        <h2 className="kx-match-title" id={`match-${match._id}`}>
          <span>{match.teamA}</span>
          <span className="kx-vs">vs</span>
          <span>{match.teamB}</span>
        </h2>

        <div className="text-center mb-3">
          {open && <div className="fw-semibold">{formatCountdown(match.startTime, now)}</div>}
          <div className="small text-muted">{formatMatchTime(match.startTime)}</div>
        </div>

        <div className="kx-odds-row">
          {[
            { side: "a", team: match.teamA },
            { side: "b", team: match.teamB },
          ].map(({ side, team }) => (
            <OddsButton
              key={team}
              side={side}
              team={team}
              odds={computeOdds(match, bets, team)}
              pool={bets[team] || 0}
              open={open}
              onClick={() => onBetClick(match, team)}
            />
          ))}
        </div>

        {!open && (
          <p className="text-center small text-muted mt-2 mb-0">
            <i className="fas fa-lock me-1" aria-hidden="true"></i>Betting is closed for this match.
          </p>
        )}
      </div>

      <button
        type="button"
        className="kx-rcard-toggle"
        onClick={() => setShowLineup((s) => !s)}
        aria-expanded={showLineup}
        aria-controls={lineupId}
      >
        {showLineup ? "Hide lineup" : "Show lineup"}
        <i className={`fas fa-chevron-${showLineup ? "up" : "down"} ms-2`} aria-hidden="true"></i>
      </button>
      <Collapse in={showLineup}>
        <div id={lineupId}>
          <div className="kx-lineups">
            <Lineup team={match.teamA} players={match.teamAPlayers} />
            <Lineup team={match.teamB} players={match.teamBPlayers} />
          </div>
        </div>
      </Collapse>
    </article>
  );
};

export default MatchCard;
