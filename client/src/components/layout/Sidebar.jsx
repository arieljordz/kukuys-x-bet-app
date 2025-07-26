import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const isActive = (path) => location.pathname.startsWith(path);

  const [adminMenuOpen, setAdminMenuOpen] = useState(
    isActive("/manage-matches") ||
      isActive("/payment-accounts") ||
      isActive("/manage-verification")
  );

  const toggleAdminMenu = () => setAdminMenuOpen(!adminMenuOpen);
  const isAdmin = user?.role === "admin";

  return (
    <aside className="main-sidebar sidebar-dark-primary elevation-4">
      {/* Brand Logo */}
      <div className="brand-link d-flex align-items-center">
        <img
          src="/images/is-icon.png"
          alt="Logo"
          className="brand-image img-circle elevation-3"
          style={{ opacity: 0.9, width: "35px", height: "35px" }}
        />
        <span className="brand-text font-weight-light ml-2">KUKUYS x BET</span>
      </div>

      <div className="sidebar">
        <nav className="mt-2">
          <ul
            className="nav nav-pills nav-sidebar flex-column"
            role="menu"
            data-widget="treeview"
            data-accordion="false"
          >
            <li className="nav-item">
              <Link
                to="/place-bet"
                className={`nav-link ${isActive("/place-bet") ? "active" : ""}`}
              >
                <i className="nav-icon fas fa-gamepad"></i>
                <p>Place Bet</p>
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/bet-history"
                className={`nav-link ${
                  isActive("/bet-history") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-history"></i>
                <p>Bet History</p>
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/deposit-funds"
                className={`nav-link ${
                  isActive("/deposit-funds") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-wallet"></i>
                <p>Deposit Funds</p>
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/withdraw-funds"
                className={`nav-link ${
                  isActive("/withdraw-funds") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-hand-holding-usd"></i>
                <p>Withdraw Funds</p>
              </Link>
            </li>

            {/* Admin Settings Treeview */}
            {isAdmin && (
              <li
                className={`nav-item has-treeview ${
                  adminMenuOpen ? "menu-open" : ""
                }`}
              >
                <div
                  className={`nav-link ${adminMenuOpen ? "active" : ""}`}
                  onClick={toggleAdminMenu}
                  style={{ cursor: "pointer" }}
                >
                  <i className="nav-icon fas fa-cogs"></i>
                  <p>
                    Admin Settings
                    <i className="right fas fa-angle-left"></i>
                  </p>
                </div>

                <ul className="nav nav-treeview">
                  <li className="nav-item">
                    <Link
                      to="/manage-verification"
                      className={`nav-link ${
                        isActive("/manage-verification") ? "active" : ""
                      }`}
                    >
                      <i className="far fa-circle nav-icon"></i>
                      <p>Manage Verification</p>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="/manage-matches"
                      className={`nav-link ${
                        isActive("/manage-matches") ? "active" : ""
                      }`}
                    >
                      <i className="far fa-circle nav-icon"></i>
                      <p>Manage Matches</p>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to="/payment-accounts"
                      className={`nav-link ${
                        isActive("/payment-accounts") ? "active" : ""
                      }`}
                    >
                      <i className="far fa-circle nav-icon"></i>
                      <p>Payment Accounts</p>
                    </Link>
                  </li>
                </ul>
              </li>
            )}

            <li className="nav-item">
              <Link
                to="/my-account"
                className={`nav-link ${
                  isActive("/my-account") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-user-cog"></i>
                <p>My Account</p>
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
