import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllTransactions,
  approveDeposit,
  rejectDeposit,
  approveWithdrawal,
  rejectWithdrawal,
} from "../../services/transactionService";
import VerificationTable from "./VerificationTable";
import VerificationModal from "./VerificationModal";
import PageHeader from "../../components/common/PageHeader";
import AdminToolbar from "../../components/common/AdminToolbar";
import FilterChips from "../../components/common/FilterChips";
import PaginationControls from "../../components/common/PaginationControls";
import EmptyState from "../../components/common/EmptyState";
import usePagedList from "../../hooks/usePagedList";
import { TransactionStatusEnum, TransactionTypeEnum } from "../../enums/enums";
import { isDeposit } from "../../utils/transactionUtils";
import { formatCurrency } from "../../utils/formatUtils";
import { confirmAction, notify, ThemedSwal } from "../../utils/alerts";

const DEFAULT_STATUS = TransactionStatusEnum.PENDING;

const VerificationPage = () => {
  const { refreshUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [proofTxn, setProofTxn] = useState(null);
  const [status, setStatus] = useState(DEFAULT_STATUS);
  const [type, setType] = useState("all");

  const load = useCallback(async () => {
    setError(false);
    try {
      const data = await getAllTransactions();
      setTransactions(
        [...(data || [])].sort((a, b) => {
          // Oldest pending first so the queue is worked in order; others newest first
          if (a.status === "pending" && b.status === "pending")
            return new Date(a.createdAt) - new Date(b.createdAt);
          return new Date(b.createdAt) - new Date(a.createdAt);
        })
      );
    } catch (err) {
      console.error("Failed to fetch transactions", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const countBy = (s) => transactions.filter((t) => s === "all" || t.status === s).length;

  const filtered = useMemo(
    () =>
      transactions.filter(
        (t) => (status === "all" || t.status === status) && (type === "all" || t.type === type)
      ),
    [transactions, status, type]
  );

  const matches = useCallback(
    (t, term) =>
      [t.user?.name, t.user?.email, t.reference, t.paymentDetails?.accountNumber, String(t.amount)].some((v) =>
        v?.toLowerCase().includes(term)
      ),
    []
  );
  const list = usePagedList(filtered, matches, 10);

  const activeFilters = (status !== DEFAULT_STATUS ? 1 : 0) + (type !== "all" ? 1 : 0);

  const run = async (txn, fn, successMsg) => {
    setBusyId(txn._id);
    try {
      await fn();
      notify.success(successMsg);
      await load();
      refreshUser();
    } catch (err) {
      notify.error(err?.response?.data?.message || err?.message || "That didn't work. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleApprove = async (txn) => {
    const deposit = isDeposit(txn);
    const who = txn.user?.name || "this player";
    const amount = formatCurrency(txn.amount);
    const d = txn.paymentDetails || {};
    const dest = [d.paymentType, d.bankName, d.accountNumber].filter(Boolean).join(" ");

    const ok = await confirmAction({
      title: `Approve ${amount} ${deposit ? "deposit" : "withdrawal"}?`,
      text: deposit
        ? `${amount} will be added to ${who}'s wallet. Make sure the payment arrived first.`
        : `Only approve after you've sent ${amount} to ${who}${dest ? ` (${dest})` : ""}.`,
      confirmText: "Approve",
    });
    if (!ok) return;

    run(
      txn,
      () => (deposit ? approveDeposit(txn._id) : approveWithdrawal(txn._id)),
      `${deposit ? "Deposit" : "Withdrawal"} approved.`
    );
  };

  const handleDecline = async (txn) => {
    const deposit = isDeposit(txn);
    const { value: remarks } = await ThemedSwal.fire({
      title: `Decline ${formatCurrency(txn.amount)} ${deposit ? "deposit" : "withdrawal"}?`,
      input: "textarea",
      inputLabel: "Reason (the player will see this)",
      inputPlaceholder: "e.g. Receipt doesn't match the amount",
      inputAttributes: { "aria-label": "Reason for declining" },
      showCancelButton: true,
      confirmButtonText: "Decline",
      customClass: { confirmButton: "btn btn-danger", cancelButton: "btn btn-outline-secondary" },
      inputValidator: (v) => (!v.trim() ? "Please give a reason." : undefined),
    });
    if (!remarks) return;

    run(
      txn,
      () => (deposit ? rejectDeposit(txn._id, remarks) : rejectWithdrawal(txn._id, remarks)),
      `${deposit ? "Deposit" : "Withdrawal"} declined.`
    );
  };

  const pending = countBy(TransactionStatusEnum.PENDING);

  const filters = (
    <>
      <FilterChips
        label="Status"
        value={status}
        onChange={setStatus}
        options={[
          { value: TransactionStatusEnum.PENDING, label: "Pending", count: pending },
          { value: TransactionStatusEnum.APPROVED, label: "Approved" },
          { value: TransactionStatusEnum.DECLINED, label: "Declined" },
          { value: "all", label: "All" },
        ]}
      />
      <FilterChips
        label="Type"
        value={type}
        onChange={setType}
        options={[
          { value: "all", label: "All" },
          { value: TransactionTypeEnum.DEPOSIT, label: "Deposits" },
          { value: TransactionTypeEnum.WITHDRAW, label: "Withdrawals" },
        ]}
      />
    </>
  );

  return (
    <section>
      <PageHeader
        title="Verification"
        subtitle={
          loading ? "Loading requests…" : pending ? `${pending} request${pending > 1 ? "s" : ""} waiting for review` : "No requests waiting"
        }
      />

      <div className="card">
        <div className="card-body">
          {error ? (
            <EmptyState icon="fas fa-wifi" title="Couldn't load requests" action={{ label: "Try again", onClick: load }} />
          ) : (
            <>
              <AdminToolbar
                search={list.search}
                onSearch={list.setSearch}
                placeholder="Search player, reference, amount…"
                filters={filters}
                activeFilters={activeFilters}
                onClearFilters={() => {
                  setStatus(DEFAULT_STATUS);
                  setType("all");
                }}
              />

              <VerificationTable
                transactions={list.pageItems}
                loading={loading}
                busyId={busyId}
                onApprove={handleApprove}
                onDecline={handleDecline}
                onProofClick={setProofTxn}
                empty={
                  status === TransactionStatusEnum.PENDING && !list.search && type === "all"
                    ? { icon: "fas fa-circle-check", title: "All caught up 🎉", message: "There are no pending deposits or withdrawals." }
                    : { icon: "fas fa-magnifying-glass", title: "No matching requests", message: "Try another filter or search." }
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

      <VerificationModal txn={proofTxn} onClose={() => setProofTxn(null)} />
    </section>
  );
};

export default VerificationPage;
