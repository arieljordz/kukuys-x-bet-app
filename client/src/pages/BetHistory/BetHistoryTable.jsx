import React from "react";
import ResponsiveTable from "../../components/common/ResponsiveTable";
import { formatCurrency, formatDateTime } from "../../utils/formatUtils";
import { BetStatusEnum } from "../../enums/enums";
import { getBetOdds, getBetPayout } from "../../utils/betUtils";

const statusInfo = {
  [BetStatusEnum.WON]: { label: "Won", variant: "success", icon: "fas fa-trophy" },
  [BetStatusEnum.LOST]: { label: "Lost", variant: "danger", icon: "fas fa-xmark" },
  [BetStatusEnum.PENDING]: { label: "Pending", variant: "warning", icon: "fas fa-hourglass-half" },
  [BetStatusEnum.REFUNDED]: { label: "Refunded", variant: "info", icon: "fas fa-rotate-left" },
};

export const BetStatusBadge = ({ status }) => {
  const s = statusInfo[status?.toLowerCase()] || {
    label: status || "Unknown",
    variant: "secondary",
    icon: "fas fa-circle-question",
  };
  return (
    <span className={`badge rounded-pill text-bg-${s.variant}`}>
      <i className={`${s.icon} me-1`} aria-hidden="true"></i>
      {s.label}
    </span>
  );
};

const getWinner = (bet) => {
  const m = bet?.match;
  if (!m?.result) return "—";
  if (m.result === "draw") return "Draw";
  return m[m.result] || "—";
};

const payoutLabel = (bet) => {
  const s = bet.status?.toLowerCase();
  if (s === BetStatusEnum.LOST) return "—";
  return formatCurrency(getBetPayout(bet));
};

const columns = [
  {
    key: "match",
    label: "Match",
    title: true,
    render: (b) => (b.match ? `${b.match.teamA} vs ${b.match.teamB}` : "Match removed"),
  },
  { key: "status", label: "Status", aside: true, render: (b) => <BetStatusBadge status={b.status} /> },
  { key: "teamSelected", label: "Your pick", card: true, className: "fw-semibold" },
  { key: "amount", label: "Stake", card: true, render: (b) => formatCurrency(b.amount) },
  {
    key: "payout",
    label: "Payout",
    card: true,
    render: (b) =>
      b.status?.toLowerCase() === BetStatusEnum.PENDING ? (
        <span title="Estimated at current odds">≈ {payoutLabel(b)}</span>
      ) : (
        payoutLabel(b)
      ),
  },
  {
    key: "odds",
    label: "Odds",
    render: (b) => {
      const o = getBetOdds(b);
      return o ? o.toFixed(2) : "—";
    },
  },
  { key: "winner", label: "Winner", render: getWinner },
  { key: "createdAt", label: "Placed", render: (b) => formatDateTime(b.createdAt) },
];

const BetHistoryTable = ({ bets = [], loading, empty }) => (
  <ResponsiveTable columns={columns} rows={bets} loading={loading} empty={empty} />
);

export default BetHistoryTable;
