import React from "react";
import { Link } from "react-router-dom";

/**
 * Friendly empty state with an optional next step.
 * action: { label, to } for a link, or { label, onClick } for a button.
 */
const EmptyState = ({ icon = "fas fa-inbox", title, message, action }) => (
  <div className="kx-empty">
    <div className="kx-empty-icon" aria-hidden="true">
      <i className={icon}></i>
    </div>
    {title && <h3>{title}</h3>}
    {message && <p>{message}</p>}
    {action &&
      (action.to ? (
        <Link to={action.to} className="btn btn-primary">
          {action.label}
        </Link>
      ) : (
        <button type="button" className="btn btn-primary" onClick={action.onClick}>
          {action.label}
        </button>
      ))}
  </div>
);

export default EmptyState;
