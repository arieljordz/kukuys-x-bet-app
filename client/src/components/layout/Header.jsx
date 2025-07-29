import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";
import NotificationDropdown from "../common/NotificationDropdown";
import { formatCurrency } from "../../utils/formatUtils";

const Header = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="main-header navbar navbar-expand navbar-white navbar-light fixed-top">
      <ul className="navbar-nav">
        <li className="nav-item">
          <a className="nav-link" data-widget="pushmenu" href="#" role="button">
            <i className="fas fa-bars"></i>
          </a>
        </li>
      </ul>

      <ul className="navbar-nav ml-auto align-items-center">
        <NotificationDropdown />

        <li className="nav-item mr-3">
          <div className="nav-link d-flex align-items-center">
            <i className="fas fa-wallet mr-1 text-success"></i>
            <span className="font-weight-bold">
              Wallet: {formatCurrency(user?.wallet ?? 0)}
            </span>
          </div>
        </li>

        <li className="nav-item mr-3">
          <button className="nav-link btn btn-link" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </li>

        <li className="nav-item pr-3">
          <ThemeToggle />
        </li>
      </ul>
    </nav>
  );
};

export default Header;
