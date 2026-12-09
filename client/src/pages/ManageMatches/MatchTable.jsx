import React from "react";
import { Button } from "react-bootstrap";
import ResponsiveTable from "../../components/common/ResponsiveTable";
import { formatDateTime } from "../../utils/formatUtils";
import { getMatchState } from "../../utils/matchUtils";

const winner = (m) => {
  if (!m.result) return "—";
  if (m.result === "draw") return "Draw";
  return m[m.result] || "—";
};

const lineup = (players = []) =>
  players.length ? players.map((p) => `${p.name} (${p.role})`).join(", ") : "No lineup";

const columns = [
  {
    key: "teams",
    label: "Match",
    title: true,
    render: (m) => (
      <span className="d-inline-flex align-items-center gap-2 flex-wrap">
        <span className="kx-team-dot" aria-hidden="true"></span>
        {m.teamA}
        <span className="kx-vs">vs</span>
        <span className="kx-team-dot kx-team-dot-b" aria-hidden="true"></span>
        {m.teamB}
        <span className="kx-sub d-none d-md-block w-100">
          {(m.teamAPlayers?.length || 0)} v {(m.teamBPlayers?.length || 0)} players
        </span>
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    aside: true,
    render: (m) => {
      const s = getMatchState(m);
      return (
        <span className={`badge rounded-pill text-bg-${s.variant} kx-state-badge`}>
          <i className={`${s.icon} me-1`} aria-hidden="true"></i>
          {s.label}
        </span>
      );
    },
  },
  { key: "startTime", label: "Starts", card: true, className: "text-nowrap", render: (m) => formatDateTime(m.startTime) },
  { key: "bestOf", label: "Format", card: true, render: (m) => `Best of ${m.bestOf}` },
  { key: "winner", label: "Winner", card: true, render: winner },
  { key: "lineupA", label: "Team A lineup", hideOnDesktop: true, render: (m) => lineup(m.teamAPlayers) },
  { key: "lineupB", label: "Team B lineup", hideOnDesktop: true, render: (m) => lineup(m.teamBPlayers) },
];

const MatchTable = ({ matches = [], loading, empty, onEdit, onDelete }) => (
  <ResponsiveTable
    columns={columns}
    rows={matches}
    loading={loading}
    empty={empty}
    actions={(m) => (
      <>
        <Button size="sm" variant="outline-secondary" onClick={() => onEdit(m)} aria-label={`Edit ${m.teamA} vs ${m.teamB}`}>
          <i className="fas fa-pen me-1" aria-hidden="true"></i>Edit
        </Button>
        <Button size="sm" variant="outline-danger" onClick={() => onDelete(m)} aria-label={`Delete ${m.teamA} vs ${m.teamB}`}>
          <i className="fas fa-trash-can me-1" aria-hidden="true"></i>Delete
        </Button>
      </>
    )}
  />
);

export default MatchTable;
