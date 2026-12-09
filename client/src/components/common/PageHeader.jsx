import React from "react";

/** Page title + optional subtitle and right-side actions. */
const PageHeader = ({ title, subtitle, actions, as = "h1" }) => {
  const Heading = as;
  return (
  <div className="kx-page-header">
    <div className="min-w-0">
      <Heading className="h1">{title}</Heading>
      {subtitle && <p className="kx-page-subtitle">{subtitle}</p>}
    </div>
    {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
  </div>
  );
};

export default PageHeader;
