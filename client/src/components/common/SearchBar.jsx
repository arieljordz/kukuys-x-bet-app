import React from "react";

const SearchBar = ({
  searchTerm = "",
  onSearchChange,
  itemsPerPage = 5,
  onItemsPerPageChange,
  itemsPerPageOptions = [5, 10, 20, 50, "All"],
  placeholder = "Search…",
}) => (
  <div className="d-flex gap-2 mb-3 align-items-stretch">
    <div className="input-group flex-grow-1" style={{ maxWidth: 420 }}>
      <span className="input-group-text" aria-hidden="true">
        <i className="fas fa-magnifying-glass"></i>
      </span>
      <input
        type="search"
        className="form-control"
        placeholder={placeholder}
        aria-label="Search"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>

    <select
      className="form-select ms-auto d-none d-sm-block"
      style={{ width: "auto" }}
      aria-label="Rows per page"
      value={itemsPerPage}
      onChange={(e) => onItemsPerPageChange(e.target.value)}
    >
      {itemsPerPageOptions.map((opt) => (
        <option key={opt} value={opt}>
          Show {opt}
        </option>
      ))}
    </select>
  </div>
);

export default SearchBar;
