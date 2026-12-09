import React from "react";
import ResponsiveTable from "../../components/common/ResponsiveTable";
import { formatCurrency, formatDateTime } from "../../utils/formatUtils";

const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

const columns = [
  {
    key: "name",
    label: "Player",
    title: true,
    render: (u) => (
      <span className="d-inline-flex align-items-center gap-2 min-w-0">
        <span className="kx-avatar kx-avatar-sm" aria-hidden="true">
          {initials(u.name)}
        </span>
        <span className="min-w-0">
          {u.name || "—"}
          <span className="kx-sub">{u.email}</span>
        </span>
      </span>
    ),
  },
  {
    key: "role",
    label: "Role",
    aside: true,
    render: (u) => (
      <span className={`badge rounded-pill text-bg-${u.role === "admin" ? "primary" : "secondary"}`}>
        {u.role === "admin" ? "Admin" : "Player"}
      </span>
    ),
  },
  { key: "wallet", label: "Balance", card: true, className: "fw-bold text-nowrap", render: (u) => formatCurrency(u.wallet || 0) },
  { key: "phone", label: "Phone", card: true, render: (u) => u.phone || "—" },
  { key: "createdAt", label: "Joined", className: "text-nowrap", render: (u) => formatDateTime(u.createdAt) },
];

const UserTable = ({ users = [], loading, empty }) => (
  <ResponsiveTable columns={columns} rows={users} loading={loading} empty={empty} />
);

export default UserTable;
