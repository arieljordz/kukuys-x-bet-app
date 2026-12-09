import React, { useCallback, useEffect, useMemo, useState } from "react";
import BetHistoryTable from "./BetHistoryTable";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import usePagedList from "../../hooks/usePagedList";
import { getUserBets } from "../../services/betService";
import { formatCurrency } from "../../utils/formatUtils";
import { BetStatusEnum } from "../../enums/enums";

const filters = [
  { value: "all", label: "All" },
  { value: BetStatusEnum.PENDING, label: "Pending" },
  { value: BetStatusEnum.WON, label: "Won" },
  { value: BetStatusEnum.LOST, label: "Lost" },
];

const BetHistoryPage = () => {
  const [bets, setBets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [status, setStatus] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await getUserBets();
      setBets([...(data || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      console.error("Error fetching bets:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const byStatus = useMemo(
    () => (status === "all" ? bets : bets.filter((b) => b.status?.toLowerCase() === status)),
    [bets, status]
  );

  const matches = useCallback(
    (b, term) =>
      [b.match?.teamA, b.match?.teamB, b.teamSelected].some((v) => v?.toLowerCase().includes(term)),
    []
  );
  const list = usePagedList(byStatus, matches, 10);

  const stats = useMemo(
    () => ({
      count: bets.length,
      wagered: bets.reduce((s, b) => s + (b.amount || 0), 0),
      won: bets.filter((b) => b.status === BetStatusEnum.WON).length,
    }),
    [bets]
  );

  return (
    <section>
      <PageHeader title="Bet history" subtitle="Every bet you've placed, newest first." />

      {!loading && !error && bets.length > 0 && (
        <div className="kx-stats">
          <div className="kx-stat">
            <div className="kx-stat-label">Bets</div>
            <div className="kx-stat-value">{stats.count}</div>
          </div>
          <div className="kx-stat">
            <div className="kx-stat-label">Wagered</div>
            <div className="kx-stat-value">{formatCurrency(stats.wagered)}</div>
          </div>
          <div className="kx-stat">
            <div className="kx-stat-label">Won</div>
            <div className="kx-stat-value">
              {stats.won} <span className="small text-muted fw-normal">bets</span>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          {error ? (
            <EmptyState
              icon="fas fa-wifi"
              title="Couldn't load your bets"
              action={{ label: "Try again", onClick: load }}
            />
          ) : (
            <>
              <div className="kx-segmented mb-3" role="group" aria-label="Filter by status">
                {filters.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    className={`kx-segment border-0 bg-transparent ${status === f.value ? "active" : ""}`}
                    aria-pressed={status === f.value}
                    onClick={() => setStatus(f.value)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <SearchBar
                searchTerm={list.search}
                onSearchChange={list.setSearch}
                itemsPerPage={list.pageSize}
                onItemsPerPageChange={list.setPageSize}
                itemsPerPageOptions={[10, 20, 50, "All"]}
                placeholder="Search team…"
              />

              <BetHistoryTable
                bets={list.pageItems}
                loading={loading}
                empty={
                  bets.length === 0
                    ? {
                        icon: "fas fa-ticket",
                        title: "No bets yet",
                        message: "Your bets will show up here after you place one.",
                        action: { label: "Place a bet", to: "/place-bet" },
                      }
                    : { icon: "fas fa-magnifying-glass", title: "No matching bets", message: "Try another filter or search." }
                }
              />

              <PaginationControls
                currentPage={list.page}
                totalPages={list.totalPages}
                totalItems={list.totalItems}
                indexOfFirstItem={list.start}
                indexOfLastItem={list.end}
                onPageChange={list.setPage}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default BetHistoryPage;
