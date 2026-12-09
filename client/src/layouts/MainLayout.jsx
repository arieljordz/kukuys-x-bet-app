import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import BottomTabBar from "../components/layout/BottomTabBar";
import Footer from "../components/layout/Footer";

const getInitialCollapsed = () => {
  const stored = localStorage.getItem("sidebar");
  if (stored) return stored === "collapsed";
  // Default: icons-only on tablets / small laptops, expanded on wide screens
  return window.innerWidth < 1200;
};

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(getInitialCollapsed);

  // Only remember a choice the user made; otherwise follow the screen width.
  const toggleSidebar = () =>
    setCollapsed((c) => {
      localStorage.setItem("sidebar", !c ? "collapsed" : "expanded");
      return !c;
    });

  useEffect(() => {
    if (localStorage.getItem("sidebar")) return;
    const mql = window.matchMedia("(min-width: 1200px)");
    const onChange = (e) => setCollapsed(!e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return (
    <div className={`kx-app ${collapsed ? "is-collapsed" : ""}`}>
      <a href="#main" className="visually-hidden-focusable">
        Skip to content
      </a>

      <Sidebar />
      <Header
        sidebarCollapsed={collapsed}
        onToggleSidebar={toggleSidebar}
      />

      <main id="main" className="kx-main" tabIndex={-1}>
        <div className="kx-content">
          <Outlet />
        </div>
        <Footer />
      </main>

      <BottomTabBar />
    </div>
  );
};

export default MainLayout;
