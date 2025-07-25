import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";

const Header = () => {
  const { logout, user } = useAuth(); // Make sure user includes balance
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="main-header navbar navbar-expand navbar-white navbar-light fixed-top">
      {/* Left navbar links */}
      <ul className="navbar-nav">
        <li className="nav-item">
          <a
            className="nav-link"
            data-widget="pushmenu"
            href="#"
            role="button"
          >
            <i className="fas fa-bars"></i>
          </a>
        </li>
      </ul>

      {/* Right navbar */}
      <ul className="navbar-nav ml-auto align-items-center">
        {/* Theme Toggle */}
        <li className="nav-item mr-3">
          <ThemeToggle />
        </li>

        {/* Wallet Balance */}
        <li className="nav-item mr-3">
          <div className="nav-link d-flex align-items-center">
            <i className="fas fa-wallet mr-1 text-success"></i>
            <span className="font-weight-bold">
              ₱{user?.balance?.toFixed(2) || "0.00"}
            </span>
          </div>
        </li>

        {/* Logout */}
        <li className="nav-item">
          <button className="nav-link btn btn-link" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Header;
