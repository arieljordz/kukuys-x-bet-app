import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";

const Header = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  // console.log("user:", user);
  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  useEffect(() => {
    // console.log("Wallet updated in header:", user?.wallet);
  }, [user?.wallet]);

  return (
    <nav className="main-header navbar navbar-expand navbar-white navbar-light fixed-top">
      {/* Left navbar links */}
      <ul className="navbar-nav">
        <li className="nav-item">
          <a className="nav-link" data-widget="pushmenu" href="#" role="button">
            <i className="fas fa-bars"></i>
          </a>
        </li>
      </ul>

      {/* Right navbar */}
      <ul className="navbar-nav ml-auto align-items-center">
        {/* Wallet Balance */}
        <li className="nav-item mr-3">
          <div className="nav-link d-flex align-items-center">
            <i className="fas fa-wallet mr-1 text-success"></i>
            <span className="font-weight-bold">
              Wallet: ₱{(user?.wallet ?? 0).toFixed(2)}
            </span>
          </div>
        </li>

        {/* Logout */}
        <li className="nav-item mr-3">
          <button className="nav-link btn btn-link" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </li>
        {/* Theme Toggle */}
        <li className="nav-item pr-2">
          <ThemeToggle />
        </li>
      </ul>
    </nav>
  );
};

export default Header;
