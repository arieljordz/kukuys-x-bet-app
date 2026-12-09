import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../common/NotificationBell";
import { formatCurrency } from "../../utils/formatUtils";
import Brand from "./Brand";
import { getPageTitle } from "./navConfig";

const Header = ({ sidebarCollapsed, onToggleSidebar }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const balance = formatCurrency(user?.wallet ?? 0);

  return (
    <header className="kx-topbar">
      {/* Phones: brand on the left */}
      <Brand className="d-md-none" />

      {/* Tablet/desktop: collapse toggle + page title */}
      <button
        type="button"
        className="kx-icon-btn d-none d-md-inline-flex"
        onClick={onToggleSidebar}
        aria-label={sidebarCollapsed ? "Expand menu" : "Collapse menu"}
        aria-expanded={!sidebarCollapsed}
      >
        <i className="fas fa-bars" aria-hidden="true"></i>
      </button>
      <h1 className="kx-topbar-title d-none d-md-block">{getPageTitle(pathname)}</h1>

      <div className="ms-auto d-flex align-items-center gap-1 gap-sm-2">
        <Link
          to="/deposit-funds"
          className="kx-balance-pill"
          aria-label={`Wallet balance ${balance}. Open wallet`}
        >
          <i className="fas fa-wallet" aria-hidden="true"></i>
          <span>{balance}</span>
        </Link>
        <NotificationBell />
      </div>
    </header>
  );
};

export default Header;
