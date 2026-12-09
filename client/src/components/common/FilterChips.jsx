import React from "react";

/**
 * Single-choice filter as a row of chips.
 * options: [{ value, label, count? }]
 */
const FilterChips = ({ label, options, value, onChange }) => (
  <div className="kx-filter-group">
    {label && <div className="kx-filter-label">{label}</div>}
    <div className="kx-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`kx-chip ${value === o.value ? "active" : ""}`}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.count != null && <span className="kx-chip-count">{o.count}</span>}
        </button>
      ))}
    </div>
  </div>
);

export default FilterChips;
