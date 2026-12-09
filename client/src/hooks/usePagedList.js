import { useEffect, useMemo, useState } from "react";

/**
 * Client-side search + pagination for a list.
 * `matches(item, term)` decides whether an item fits the lower-cased search term.
 */
const usePagedList = (items, matches, initialPageSize = 10) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? items.filter((it) => matches(it, term)) : items;
  }, [items, search, matches]);

  useEffect(() => setPage(1), [search, pageSize]);

  const size = pageSize === "All" ? Math.max(filtered.length, 1) : Number(pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * size;
  const pageItems = filtered.slice(start, start + size);

  return {
    search,
    setSearch,
    page: current,
    setPage,
    pageSize,
    setPageSize,
    pageItems,
    totalItems: filtered.length,
    totalPages,
    start,
    end: start + pageItems.length,
  };
};

export default usePagedList;
