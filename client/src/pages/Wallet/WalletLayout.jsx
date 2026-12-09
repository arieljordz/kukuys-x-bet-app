import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/formatUtils";

const tabs = [
  { to: "/wallet", label: "Overview", end: true },
  { to: "/wallet/deposit", label: "Deposit" },
  { to: "/wallet/withdraw", label: "Withdraw" },
  { to: "/wallet/history", label: "History" },
];

/** Wallet hub: balance on top, then Overview / Deposit / Withdraw / History. */
const WalletLayout = () => {
  const { user } = useAuth();

  return (
    <section className="kx-wallet">
      <div className="kx-balance-card">
        <div className="kx-balance-label">Available balance</div>
        <div className="kx-balance-amount">{formatCurrency(user?.wallet ?? 0)}</div>
      </div>

      <nav className="kx-segmented" aria-label="Wallet sections">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className="kx-segment">
            {t.label}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </section>
  );
};

export default WalletLayout;
