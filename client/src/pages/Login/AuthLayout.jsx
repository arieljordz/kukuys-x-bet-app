import React from "react";

/** Shared shell for the login and register screens. */
const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="kx-auth">
    <div className="kx-auth-card">
      <div className="kx-auth-brand">
        <img src="/images/kukuysxbet-icon.png" alt="" />
        <span>
          KUKUYS <span className="text-primary">x</span> BET
        </span>
      </div>

      <div className="card">
        <div className="card-body p-4">
          <h1 className="h4 mb-1">{title}</h1>
          {subtitle && <p className="text-muted mb-4">{subtitle}</p>}
          {children}
        </div>
      </div>

      {footer && <div className="text-center mt-3">{footer}</div>}
    </div>
  </div>
);

export default AuthLayout;
