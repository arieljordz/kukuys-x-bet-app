import React from "react";
import { Link } from "react-router-dom";

const Brand = ({ className = "" }) => (
  <Link to="/place-bet" className={`kx-brand ${className}`} aria-label="Kukuys X Bet home">
    <img src="/images/kukuysxbet-icon.png" alt="" />
    <span className="kx-brand-text">
      KUKUYS <span>x</span> BET
    </span>
  </Link>
);

export default Brand;
