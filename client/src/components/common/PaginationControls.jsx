import React from "react";

const PaginationControls = ({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  indexOfFirstItem = 0,
  indexOfLastItem = 0,
  onPageChange,
}) => {
  if (totalItems === 0) return null;

  const start = totalItems === 1 ? 1 : indexOfFirstItem + 1;
  const end = Math.min(indexOfLastItem, totalItems);

  const renderPageNumbers = () => {
    const pageButtons = [];
    const maxVisible = 3; // show max 3 page buttons
    const half = Math.floor(maxVisible / 2);
    let startPage = Math.max(currentPage - half, 1);
    let endPage = Math.min(startPage + maxVisible - 1, totalPages);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(endPage - maxVisible + 1, 1);
    }

    if (startPage > 1) {
      pageButtons.push(
        <li key={1} className={`page-item ${currentPage === 1 ? "active" : ""}`}>
          <button className="page-link" onClick={() => onPageChange(1)}>1</button>
        </li>
      );
      if (startPage > 2) {
        pageButtons.push(
          <li key="start-ellipsis" className="page-item disabled d-none d-sm-block">
            <span className="page-link">...</span>
          </li>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      if (i !== 1 && i !== totalPages) {
        pageButtons.push(
          <li key={i} className={`page-item ${currentPage === i ? "active" : ""}`}>
            <button className="page-link" onClick={() => onPageChange(i)}>{i}</button>
          </li>
        );
      }
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pageButtons.push(
          <li key="end-ellipsis" className="page-item disabled d-none d-sm-block">
            <span className="page-link">...</span>
          </li>
        );
      }
      pageButtons.push(
        <li key={totalPages} className={`page-item ${currentPage === totalPages ? "active" : ""}`}>
          <button className="page-link" onClick={() => onPageChange(totalPages)}>{totalPages}</button>
        </li>
      );
    }

    return pageButtons;
  };

  return (
    <div className="d-flex justify-content-between align-items-center mt-3 flex-column flex-sm-row gap-2">
      <div className="text-muted text-center text-sm-start">
        Showing {totalItems === 1 ? "1 row" : `${start}–${end} rows`} out of{" "}
        {totalItems === 1 ? "1 entry" : `${totalItems} entries`}
      </div>

      {totalPages > 1 && (
        <ul className="pagination mb-0 justify-content-center">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onPageChange(currentPage - 1)}>Previous</button>
          </li>
          {renderPageNumbers()}
          <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onPageChange(currentPage + 1)}>Next</button>
          </li>
        </ul>
      )}
    </div>
  );
};

export default PaginationControls;
