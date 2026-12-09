import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "./PageHeader";

const SectionHeaderWithHelp = ({ title, subtitle, docLink = "/documentation", tooltip = "How to Bet" }) => (
  <PageHeader
    title={title}
    subtitle={subtitle}
    actions={
      <Link to={docLink} className="btn btn-outline-secondary btn-sm" title={tooltip}>
        <i className="fas fa-circle-question me-1" aria-hidden="true"></i>
        {tooltip}
      </Link>
    }
  />
);

export default SectionHeaderWithHelp;
