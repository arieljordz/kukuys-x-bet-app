import React from "react";
import { formatCurrency, formatDateTime } from "../../utils/formatUtils";
import { txnStatus, isDeposit } from "../../utils/transactionUtils";

export const TxnStatusBadge = ({ status }) => {
  const s = txnStatus[status] || { label: status || "Unknown", variant: "secondary", icon: "fas fa-circle-question" };
  return (
    <span className={`badge rounded-pill text-bg-${s.variant}`}>
      <i className={`${s.icon} me-1`} aria-hidden="true"></i>
      {s.label}
    </span>
  );
};

/** Compact row for the wallet overview list. */
const TransactionItem = ({ txn }) => {
  const deposit = isDeposit(txn);
  return (
    <li className="kx-txn">
      <span className={`kx-txn-icon ${deposit ? "is-in" : "is-out"}`} aria-hidden="true">
        <i className={`fas ${deposit ? "fa-arrow-down" : "fa-arrow-up"}`}></i>
      </span>
      <div className="flex-grow-1 min-w-0">
        <div className="fw-semibold">{deposit ? "Deposit" : "Withdrawal"}</div>
        <div className="small text-muted">{formatDateTime(txn.createdAt)}</div>
      </div>
      <div className="text-end">
        <div className="fw-bold">
          {deposit ? "+" : "−"}
          {formatCurrency(txn.amount)}
        </div>
        <TxnStatusBadge status={txn.status} />
      </div>
    </li>
  );
};

export default TransactionItem;
