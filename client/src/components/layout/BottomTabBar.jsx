import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { RoleEnum } from "../../enums/enums";
import ResponsiveSheet from "../common/ResponsiveSheet";
import { tabNav, adminNav, isPathActive } from "./navConfig";

const BottomTabBar = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === RoleEnum.ADMIN;
  const [adminOpen, setAdminOpen] = useState(false);

  // Close the admin sheet after navigating
  useEffect(() => setAdminOpen(false), [pathname]);

  const adminActive = isPathActive(pathname, adminNav.map((i) => i.path));

  return (
    <>
      <nav className="kx-tabbar" aria-label="Main">
        {tabNav.map((tab) => {
          const active = isPathActive(pathname, tab.match);
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`kx-tab ${active ? "active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <i className={tab.icon} aria-hidden="true"></i>
              <span>{tab.label}</span>
            </Link>
          );
        })}

        {isAdmin && (
          <button
            type="button"
            className={`kx-tab ${adminActive ? "active" : ""}`}
            onClick={() => setAdminOpen(true)}
            aria-haspopup="dialog"
          >
            <i className="fas fa-screwdriver-wrench" aria-hidden="true"></i>
            <span>Admin</span>
          </button>
        )}
      </nav>

      {isAdmin && (
        <ResponsiveSheet show={adminOpen} onHide={() => setAdminOpen(false)} title="Admin">
          <ul className="kx-menu-list">
            {adminNav.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={isPathActive(pathname, [item.path]) ? "active" : ""}
                >
                  <i className={item.icon} aria-hidden="true"></i>
                  <span>{item.label}</span>
                  <i className="fas fa-chevron-right kx-chevron" aria-hidden="true"></i>
                </Link>
              </li>
            ))}
          </ul>
        </ResponsiveSheet>
      )}
    </>
  );
};

export default BottomTabBar;
