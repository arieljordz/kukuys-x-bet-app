import React, { useState } from "react";
import { Button } from "react-bootstrap";
import { useIsMobile } from "../../hooks/useMediaQuery";
import ResponsiveSheet from "./ResponsiveSheet";

/**
 * Search + filters for admin lists.
 * Desktop/tablet: filters sit inline under the search box.
 * Phones: a "Filter" button opens them in a bottom sheet.
 *
 * filters: node (e.g. one or more <FilterChips/>)
 * activeFilters: number of non-default filters (shown on the button)
 */
const AdminToolbar = ({
  search,
  onSearch,
  placeholder = "Search…",
  filters,
  activeFilters = 0,
  onClearFilters,
}) => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  return (
    <div className="kx-toolbar">
      <div className="d-flex gap-2">
        <div className="input-group flex-grow-1">
          <span className="input-group-text" aria-hidden="true">
            <i className="fas fa-magnifying-glass"></i>
          </span>
          <input
            type="search"
            className="form-control"
            placeholder={placeholder}
            aria-label="Search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>

        {filters && isMobile && (
          <Button
            variant="outline-secondary"
            onClick={() => setOpen(true)}
            className="flex-shrink-0 position-relative"
            aria-label={activeFilters ? `Filters, ${activeFilters} active` : "Filters"}
          >
            <i className="fas fa-sliders" aria-hidden="true"></i>
            <span className="ms-2">Filter</span>
            {activeFilters > 0 && <span className="kx-dot-badge">{activeFilters}</span>}
          </Button>
        )}
      </div>

      {filters && !isMobile && <div className="kx-toolbar-filters">{filters}</div>}

      {filters && isMobile && (
        <ResponsiveSheet
          show={open}
          onHide={() => setOpen(false)}
          title="Filters"
          footer={
            <>
              {onClearFilters && (
                <Button variant="outline-secondary" onClick={onClearFilters} disabled={!activeFilters}>
                  Reset
                </Button>
              )}
              <Button variant="primary" onClick={() => setOpen(false)}>
                Show results
              </Button>
            </>
          }
        >
          <div className="d-flex flex-column gap-3">{filters}</div>
        </ResponsiveSheet>
      )}
    </div>
  );
};

export default AdminToolbar;
