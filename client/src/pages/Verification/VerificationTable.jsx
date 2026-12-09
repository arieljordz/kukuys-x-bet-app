import React from "react";
import { Button, Spinner } from "react-bootstrap";
import ResponsiveTable from "../../components/common/ResponsiveTable";
import { TxnStatusBadge } from "../Wallet/TransactionItem";
import { TransactionStatusEnum } from "../../enums/enums";
import { isDeposit } from "../../utils/transactionUtils";
import { formatCurrency, formatDateTime } from "../../utils/formatUtils";

const paymentLine = (t) => {
  const d = t.paymentDetails || {};
  if (!d.paymentType && !d.accountNumber) return "—";
  return [d.paymentType, d.bankName, d.accountNumber].filter(Boolean).join(" · ");
};

const VerificationTable = ({ transactions = [], loading, empty, busyId, onApprove, onDecline, onProofClick }) => {
  const columns = [
    {
      key: "user",
      label: "Player",
      title: true,
      render: (t) => (
        <span>
          {t.user?.name || "Unknown player"}
          {t.user?.email && <span className="kx-sub">{t.user.email}</span>}
        </span>
      ),
    },
    { key: "status", label: "Status", aside: true, render: (t) => <TxnStatusBadge status={t.status} /> },
    {
      key: "type",
      label: "Type",
      card: true,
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
    { key: "amount", label: "Amount", card: true, className: "fw-bold text-nowrap", render: (t) => formatCurrency(t.amount) },
    {
      key: "payment",
      label: "Account",
      card: true,
      render: (t) => (
        <span>
          {paymentLine(t)}
          {t.reference && <span className="kx-sub">Ref: {t.reference}</span>}
        </span>
      ),
    },
    {
      key: "proof",
      label: "Receipt",
      card: true,
      render: (t) =>
        t.proofImage ? (
          <Button variant="link" size="sm" className="p-0" onClick={() => onProofClick(t)}>
            <i className="fas fa-image me-1" aria-hidden="true"></i>View
          </Button>
        ) : (
          <span className="text-muted">None</span>
        ),
    },
    { key: "createdAt", label: "Requested", className: "text-nowrap", render: (t) => formatDateTime(t.createdAt) },
    { key: "verifiedBy", label: "Reviewed by", render: (t) => t.verifiedBy?.name || "—" },
    { key: "remarks", label: "Remarks", render: (t) => t.remarks || "—" },
  ];

  const actions = (t) => {
    if (t.status !== TransactionStatusEnum.PENDING) return null;
    const busy = busyId === t._id;
    return (
      <>
        <Button
          size="sm"
          variant="outline-danger"
          onClick={() => onDecline(t)}
          disabled={busy}
          aria-label={`Decline ${formatCurrency(t.amount)} from ${t.user?.name || "player"}`}
        >
          <i className="fas fa-xmark me-1" aria-hidden="true"></i>Decline
        </Button>
        <Button
          size="sm"
          variant="success"
          onClick={() => onApprove(t)}
          disabled={busy}
          aria-label={`Approve ${formatCurrency(t.amount)} from ${t.user?.name || "player"}`}
        >
          {busy ? (
            <Spinner size="sm" animation="border" role="status" aria-label="Working" />
          ) : (
            <>
              <i className="fas fa-check me-1" aria-hidden="true"></i>Approve
            </>
          )}
        </Button>
      </>
    );
  };

  return (
    <ResponsiveTable
      columns={columns}
      rows={transactions}
      loading={loading}
      empty={empty}
      actions={actions}
    />
  );
};

export default VerificationTable;
