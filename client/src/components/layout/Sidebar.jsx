import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { RoleEnum } from "../../enums/enums";
import Brand from "./Brand";
import { playerNav, walletNav, adminNav, accountNav } from "./navConfig";
import useSignOut from "../../hooks/useSignOut";

const NavItem = ({ path, label, icon }) => (
  <NavLink to={path} className="kx-nav-link" title={label}>
    <i className={icon} aria-hidden="true"></i>
    <span className="kx-nav-label">{label}</span>
  </NavLink>
);

const Section = ({ title, items }) => (
  <>
    <div className="kx-nav-section">{title}</div>
    {items.map((item) => (
      <NavItem key={item.path} {...item} />
    ))}
  </>
);

const Sidebar = () => {
  const { user } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const signOut = useSignOut();
  const isAdmin = user?.role === RoleEnum.ADMIN;

  return (
    <aside className="kx-sidebar" aria-label="Main menu">
      <div className="kx-sidebar-head">
        <Brand />
      </div>

      <nav>
        <Section title="Play" items={playerNav} />
        <Section title="Wallet" items={walletNav} />
        {isAdmin && <Section title="Admin" items={adminNav} />}
        <Section title="Account" items={accountNav} />
      </nav>

      <div className="kx-sidebar-foot">
        <button
          type="button"
          className="kx-nav-link w-100 border-0 bg-transparent"
          onClick={toggleDarkMode}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          <i className={`fas ${darkMode ? "fa-sun" : "fa-moon"}`} aria-hidden="true"></i>
          <span className="kx-nav-label">{darkMode ? "Light mode" : "Dark mode"}</span>
        </button>
        <button
          type="button"
          className="kx-nav-link w-100 border-0 bg-transparent"
          onClick={signOut}
          title="Log out"
        >
          <i className="fas fa-right-from-bracket" aria-hidden="true"></i>
          <span className="kx-nav-label">Log out</span>
        </button>
        <div className="kx-sidebar-meta">Kukuys X Bet v1.0</div>
      </div>
    </aside>
  );
};

export default Sidebar;
