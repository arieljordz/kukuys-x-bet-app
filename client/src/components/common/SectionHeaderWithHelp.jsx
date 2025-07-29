import React from "react";

const SectionHeaderWithHelp = ({
  title,
  docLink = "/documentation",
  tooltip = "How to Bet",
}) => {
  return (
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h4 className="mb-0">{title}</h4>
      <a
        href={docLink}
        target="_blank"
        rel="noopener noreferrer"
        title={tooltip}
      >
        <i className="fas fa-info-circle"></i>
      </a>
    </div>
  );
};

export default SectionHeaderWithHelp;
