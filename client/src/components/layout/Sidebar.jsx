import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { RoleEnum } from "../../enums/enums";

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === RoleEnum.ADMIN;

  const isActive = (path) => location.pathname.startsWith(path);

  const [adminMenuOpen, setAdminMenuOpen] = useState(
    ["/manage-matches", "/payment-accounts", "/manage-verification", "/all-users"].some(isActive)
  );

  const toggleAdminMenu = () => setAdminMenuOpen((prev) => !prev);

  // Regular menu items
  const menuItems = [
    { path: "/place-bet", label: "Place Bet", icon: "fas fa-gamepad" },
    { path: "/bet-history", label: "Bet History", icon: "fas fa-history" },
    { path: "/deposit-funds", label: "Deposit Funds", icon: "fas fa-wallet" },
    { path: "/withdraw-funds", label: "Withdraw Funds", icon: "fas fa-hand-holding-usd" },
    { path: "/transactions", label: "My Transactions", icon: "fas fa-receipt" },
  ];

  // Admin submenu
  const adminSubmenu = [
    { path: "/manage-verification", label: "Manage Verification" },
    { path: "/manage-matches", label: "Manage Matches" },
    { path: "/payment-accounts", label: "Payment Accounts" },
    { path: "/all-users", label: "All Users" },
  ];

  const NavItem = ({ path, label, icon }) => (
    <li className="nav-item">
      <Link to={path} className={`nav-link ${isActive(path) ? "active" : ""}`}>
        <i className={`nav-icon ${icon}`}></i>
        <p>{label}</p>
      </Link>
    </li>
  );

  const SubNavItem = ({ path, label }) => (
    <li className="nav-item">
      <Link to={path} className={`nav-link ${isActive(path) ? "active" : ""}`}>
        <i className="far fa-circle nav-icon"></i>
        <p>{label}</p>
      </Link>
    </li>
  );

  return (
    <aside className="main-sidebar sidebar-dark-primary elevation-4">
      {/* Brand Logo */}
      <div className="brand-link d-flex align-items-center">
        <img
          src="/images/kukuysxbet-icon.png"
          alt="Logo"
          className="brand-image img-circle elevation-3"
          style={{ opacity: 0.9, width: "35px", height: "35px" }}
        />
        <span className="brand-text font-weight-light ml-2">KUKUYS x BET</span>
      </div>

      <div className="sidebar">
        <nav className="mt-2">
          <ul className="nav nav-pills nav-sidebar flex-column" role="menu" data-widget="treeview" data-accordion="false">
            {menuItems.map((item) => (
              <NavItem key={item.path} {...item} />
            ))}

            {/* Admin Menu */}
            {isAdmin && (
              <li className={`nav-item has-treeview ${adminMenuOpen ? "menu-open" : ""}`}>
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
                  {adminSubmenu.map((item) => (
                    <SubNavItem key={item.path} {...item} />
                  ))}
                </ul>
              </li>
            )}

            {/* My Account */}
            <NavItem path="/my-account" label="My Account" icon="fas fa-user-cog" />
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
