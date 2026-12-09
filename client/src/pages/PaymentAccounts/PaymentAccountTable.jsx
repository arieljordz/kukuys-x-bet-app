import React, { useState } from "react";
import { Button } from "react-bootstrap";
import ResponsiveTable from "../../components/common/ResponsiveTable";
import CopyButton from "../../components/common/CopyButton";
import { formatDateTime } from "../../utils/formatUtils";

// QR thumbnail; falls back to an icon when there's no image or it fails to load
const QrThumb = ({ url }) => {
  const [broken, setBroken] = useState(false);
  if (!url || broken) {
    return (
      <span className="kx-qr-thumb kx-qr-thumb-empty" aria-hidden="true">
        <i className="fas fa-qrcode"></i>
      </span>
    );
  }
  return <img src={url} alt="" className="kx-qr-thumb" loading="lazy" onError={() => setBroken(true)} />;
};

const columns = [
  {
    key: "account",
    label: "Account",
    title: true,
    render: (a) => (
      <span className="d-inline-flex align-items-center gap-2 min-w-0">
        <QrThumb key={a.qrCode?.url} url={a.qrCode?.url} />
        <span className="min-w-0">
          {a.provider}
          {a.bankName && <span className="kx-sub">{a.bankName}</span>}
        </span>
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    aside: true,
    render: (a) => (
      <span className={`badge rounded-pill text-bg-${a.status === "active" ? "success" : "secondary"}`}>
        {a.status === "active" ? "Shown to players" : "Hidden"}
      </span>
    ),
  },
  { key: "accountName", label: "Account name", card: true },
  {
    key: "accountNumber",
    label: "Number",
    card: true,
    render: (a) => (
      <span className="d-inline-flex flex-wrap flex-md-nowrap justify-content-end align-items-center gap-2">
        <span className="font-monospace text-nowrap">{a.accountNumber}</span>
        <CopyButton value={a.accountNumber} label="Copy account number" />
      </span>
    ),
  },
  { key: "createdAt", label: "Added", className: "text-nowrap", render: (a) => formatDateTime(a.createdAt) },
];

const PaymentAccountTable = ({ accounts = [], loading, empty, onEdit, onDelete }) => (
  <ResponsiveTable
    columns={columns}
    rows={accounts}
    loading={loading}
    empty={empty}
    actions={(a) => (
      <>
        <Button size="sm" variant="outline-secondary" onClick={() => onEdit(a)} aria-label={`Edit ${a.provider} ${a.accountNumber}`}>
          <i className="fas fa-pen me-1" aria-hidden="true"></i>Edit
        </Button>
        <Button size="sm" variant="outline-danger" onClick={() => onDelete(a)} aria-label={`Delete ${a.provider} ${a.accountNumber}`}>
          <i className="fas fa-trash-can me-1" aria-hidden="true"></i>Delete
        </Button>
      </>
    )}
  />
);

export default PaymentAccountTable;
