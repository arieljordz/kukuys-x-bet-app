import React from "react";

/** A single shimmering placeholder block. */
export const Skeleton = ({ width = "100%", height = 14, radius, className = "", style }) => (
  <span
    className={`kx-skeleton ${className}`}
    style={{ width, height, borderRadius: radius, ...style }}
    aria-hidden="true"
  />
);

/** Placeholder rows shaped like a list of items (icon + two text lines). */
export const SkeletonList = ({ rows = 4 }) => (
  <div role="status" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="d-flex align-items-center gap-3 py-2">
        <Skeleton width={36} height={36} radius="50%" />
        <div className="flex-grow-1">
          <Skeleton width="60%" height={12} className="mb-2" />
          <Skeleton width="35%" height={10} />
        </div>
      </div>
    ))}
  </div>
);

/** Placeholder card, e.g. for a match card or a mobile table card. */
export const SkeletonCard = ({ lines = 3, className = "" }) => (
  <div className={`kx-rcard p-3 ${className}`} aria-hidden="true">
    <Skeleton width="45%" height={16} className="mb-3" />
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="d-flex justify-content-between mb-2">
        <Skeleton width="30%" height={11} />
        <Skeleton width="25%" height={11} />
      </div>
    ))}
  </div>
);

/** Placeholder table body rows for desktop tables. */
export const SkeletonTableRows = ({ rows = 5, cols = 4 }) =>
  Array.from({ length: rows }).map((_, r) => (
    <tr key={r} aria-hidden="true">
      {Array.from({ length: cols }).map((__, c) => (
        <td key={c}>
          <Skeleton width={c === 0 ? "70%" : "50%"} height={12} />
        </td>
      ))}
    </tr>
  ));

export default Skeleton;
