import React, { useCallback } from "react";
import useMyTransactions from "../../hooks/useMyTransactions";
import usePagedList from "../../hooks/usePagedList";
import ResponsiveTable from "../../components/common/ResponsiveTable";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";
import EmptyState from "../../components/common/EmptyState";
import { TxnStatusBadge } from "../Wallet/TransactionItem";
import { isDeposit } from "../../utils/transactionUtils";
import { formatCurrency, formatDateTime } from "../../utils/formatUtils";

const columns = [
  {
    key: "type",
    label: "Type",
    title: true,
    render: (t) => (
      <span className="d-inline-flex align-items-center gap-2">
        <i
          className={`fas ${isDeposit(t) ? "fa-arrow-down text-success" : "fa-arrow-up text-primary"}`}
          aria-hidden="true"
        ></i>
        {isDeposit(t) ? "Deposit" : "Withdrawal"}
      </span>
    ),
  },
  { key: "status", label: "Status", aside: true, render: (t) => <TxnStatusBadge status={t.status} /> },
  { key: "amount", label: "Amount", card: true, className: "fw-semibold", render: (t) => formatCurrency(t.amount) },
  { key: "createdAt", label: "Date", card: true, render: (t) => formatDateTime(t.createdAt) },
  { key: "verifiedBy", label: "Reviewed by", render: (t) => t.verifiedBy?.name || "—" },
  { key: "remarks", label: "Remarks", render: (t) => t.remarks || "—" },
];

const TransactionPage = () => {
  const { transactions, loading, error, reload } = useMyTransactions();
  const matches = useCallback(
    (t, term) =>
      [t.type, isDeposit(t) ? "deposit" : "withdrawal", t.status, t.remarks, String(t.amount)].some((v) =>
        v?.toLowerCase().includes(term)
      ),
    []
  );
  const list = usePagedList(transactions, matches, 10);

  if (error) {
    return (
      <EmptyState
        icon="fas fa-wifi"
        title="Couldn't load your transactions"
        action={{ label: "Try again", onClick: reload }}
      />
    );
  }

  return (
    <div className="card">
      <div className="card-body">
        <SearchBar
          searchTerm={list.search}
          onSearchChange={list.setSearch}
          itemsPerPage={list.pageSize}
          onItemsPerPageChange={list.setPageSize}
          itemsPerPageOptions={[10, 20, 50, "All"]}
          placeholder="Search type, status, amount…"
        />

        <ResponsiveTable
          columns={columns}
          rows={list.pageItems}
          loading={loading}
          empty={
            list.search
              ? { icon: "fas fa-magnifying-glass", title: "No matches", message: "Try a different search." }
              : {
                  icon: "fas fa-receipt",
                  title: "No transactions yet",
                  message: "Your deposits and withdrawals will show up here.",
                  action: { label: "Make a deposit", to: "/wallet/deposit" },
                }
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
      </div>
    </div>
  );
};

export default TransactionPage;
