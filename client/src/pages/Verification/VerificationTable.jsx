import React from "react";
import { TransactionStatusEnum } from "../../enums/enums";
import { formatCurrency, formatDateTime } from "../../utils/formatUtils";

const VerificationTable = ({
  transactions = [],
  onApprove,
  onDecline,
  onProofClick,
  statusColorMap,
}) => {
  console.log("transactions:", transactions);

  const renderStatusBadge = (status) => {
    // console.log("status:", status);
    const color = statusColorMap?.[status] || "secondary";
    return (
      <span className={`badge rounded-pill text-bg-${color}`}>
        {status || "Unknown"}
      </span>
    );
  };

  const renderRows = () => {
    if (transactions.length === 0) {
      return (
        <tr>
          <td colSpan="10" className="text-center text-muted py-3">
            No transactions found.
          </td>
        </tr>
      );
    }

    return transactions.map((txn, index) => (
      <tr key={txn._id}>
        <td className="text-center align-middle">{index + 1}</td>
        <td className="text-center align-middle">{txn.user?.name || "N/A"}</td>
        <td className="text-center align-middle">{txn.type?.toUpperCase()}</td>
        <td className="text-center align-middle">
          {formatCurrency(txn.amount)}
        </td>
        <td className="text-center align-middle">
          {txn.proofImage ? (
            <button
              className="btn btn-link p-0 text-primary"
              style={{ textDecoration: "underline", cursor: "pointer" }}
              onClick={() => onProofClick?.(txn)}
            >
              View Proof of Payment
            </button>
          ) : (
            "No Proof Image"
          )}
        </td>
        <td className="text-center align-middle">
          {renderStatusBadge(txn.status)}
        </td>
        <td className="text-center align-middle">
          {txn.verifiedBy?.name || "N/A"}
        </td>
        <td className="text-center align-middle">{txn.remarks || "N/A"}</td>
        <td className="text-center align-middle">
          {formatDateTime(txn.createdAt)}
        </td>
        <td className="text-center align-middle">
          <button
            className="btn btn-sm btn-success me-1"
            onClick={() => onApprove?.(txn)}
            disabled={txn.status !== TransactionStatusEnum.PENDING}
            title="Approve"
          >
            <i className="fas fa-check-circle" />
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => onDecline?.(txn)}
            disabled={txn.status !== TransactionStatusEnum.PENDING}
            title="Decline"
          >
            <i className="fas fa-times-circle" />
          </button>
        </td>
      </tr>
    ));
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title mb-0">Verification Requests</h3>
      </div>
      <div className="card-body table-responsive p-0">
        <table className="table table-bordered table-hover mb-0">
          <thead className="thead-light">
            <tr>
              <th className="text-center" style={{ width: "50px" }}>
                #
              </th>
              <th className="text-center">Player Name</th>
              <th className="text-center">Type</th>
              <th className="text-center">Amount</th>
              <th className="text-center">Proof</th>
              <th className="text-center">Status</th>
              <th className="text-center">Verified By</th>
              <th className="text-center">Remarks</th>
              <th className="text-center">Transaction Date</th>
              <th className="text-center" style={{ width: "120px" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>{renderRows()}</tbody>
        </table>
      </div>
    </div>
  );
};

export default VerificationTable;
