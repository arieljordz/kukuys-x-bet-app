import React, { useState } from "react";
import { useIsMobile } from "../../hooks/useMediaQuery";
import { SkeletonCard, SkeletonTableRows } from "./Skeleton";
import EmptyState from "./EmptyState";

/**
 * A normal table on tablet/desktop; stacked cards on phones.
 *
 * columns: [{
 *   key: "amount",            // field on the row (also the React key)
 *   label: "Amount",
 *   render: (row) => node,    // optional custom cell
 *   title: true,              // card heading (one column)
 *   aside: true,              // shown at the top-right of the card (e.g. a status badge)
 *   card: true,               // shown on the card without expanding (default: first 3 others)
 *   hideOnCard: true,         // never shown on cards (e.g. the actions column)
 *   hideOnDesktop: true,      // only shown on phone cards (e.g. details folded into another column)
 *   className: "text-end",    // td/th class on desktop
 * }]
 * actions: (row) => node      // buttons; last column on desktop, footer on cards
 * empty: { icon, title, message, action }  // EmptyState props
 */
const ResponsiveTable = ({
  columns,
  rows = [],
  keyField = "_id",
  actions,
  actionsLabel = "Actions",
  loading = false,
  empty,
  startIndex,
  className = "",
}) => {
  const isMobile = useIsMobile();

  const cell = (col, row) => (col.render ? col.render(row) : row[col.key] ?? "—");

  if (!loading && rows.length === 0) {
    return <EmptyState {...(empty || { title: "Nothing here yet" })} />;
  }

  if (isMobile) {
    if (loading) {
      return (
        <div className="kx-rcards" role="status" aria-label="Loading">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      );
    }

    return (
      <div className={`kx-rcards ${className}`}>
        {rows.map((row, i) => (
          <MobileCard
            key={row[keyField] ?? i}
            row={row}
            columns={columns}
            cell={cell}
            actions={actions}
          />
        ))}
      </div>
    );
  }

  const tableCols = columns.filter((c) => !c.hideOnDesktop);
  const colCount = tableCols.length + (actions ? 1 : 0) + (startIndex != null ? 1 : 0);

  return (
    <div className={`kx-rtable table-responsive ${className}`}>
      <table className="table table-hover">
        <thead>
          <tr>
            {startIndex != null && <th scope="col">#</th>}
            {tableCols.map((col) => (
              <th key={col.key} scope="col" className={col.className}>
                {col.label}
              </th>
            ))}
            {actions && (
              <th scope="col" className="text-end">
                {actionsLabel}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <SkeletonTableRows rows={5} cols={colCount} />
          ) : (
            rows.map((row, i) => (
              <tr key={row[keyField] ?? i}>
                {startIndex != null && <td className="text-muted">{startIndex + i + 1}</td>}
                {tableCols.map((col) => (
                  <td key={col.key} className={col.className}>
                    {cell(col, row)}
                  </td>
                ))}
                {actions && (
                  <td className="text-end text-nowrap">
                    <div className="d-inline-flex gap-2">{actions(row)}</div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const MobileCard = ({ row, columns, cell, actions }) => {
  const [expanded, setExpanded] = useState(false);

  const titleCol = columns.find((c) => c.title) || columns[0];
  const asideCol = columns.find((c) => c.aside);
  const rest = columns.filter((c) => c !== titleCol && c !== asideCol && !c.hideOnCard);
  const hasExplicit = rest.some((c) => c.card);
  const primary = hasExplicit ? rest.filter((c) => c.card) : rest.slice(0, 3);
  const secondary = rest.filter((c) => !primary.includes(c));

  const fields = (cols) =>
    cols.map((col) => (
      <React.Fragment key={col.key}>
        <dt>{col.label}</dt>
        <dd>{cell(col, row)}</dd>
      </React.Fragment>
    ));

  return (
    <article className="kx-rcard">
      <div className="kx-rcard-head">
        <div className="min-w-0">{cell(titleCol, row)}</div>
        {asideCol && <div className="flex-shrink-0">{cell(asideCol, row)}</div>}
      </div>

      <dl>
        {fields(primary)}
        {expanded && fields(secondary)}
      </dl>

      {secondary.length > 0 && (
        <button
          type="button"
          className="kx-rcard-toggle"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
        >
          {expanded ? "Show less" : "Show details"}
          <i className={`fas fa-chevron-${expanded ? "up" : "down"} ms-2`} aria-hidden="true"></i>
        </button>
      )}

      {actions && <div className="kx-rcard-actions">{actions(row)}</div>}
    </article>
  );
};

export default ResponsiveTable;
