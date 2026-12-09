import React from "react";

const PaymentAccountTable = ({
  accounts = [],
  onEdit,
  onDelete,
  statusColorMap,
}) => {
  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "N/A";

  const renderStatusBadge = (status) => {
    const color = statusColorMap?.[status] || "secondary";
    return (
      <span className={`badge rounded-pill text-bg-${color}`}>
        {status || "Unknown"}
      </span>
    );
  };

  const renderRows = () => {
    if (accounts.length === 0) {
      return (
        <tr>
          <td colSpan="8" className="text-center text-muted py-3">
            No payment accounts found.
          </td>
        </tr>
      );
    }

    return accounts.map((account, index) => (
      <tr key={account._id}>
        <td className="text-center align-middle">{index + 1}</td>
        <td className="text-center align-middle">{account.provider}</td>
        <td className="text-center align-middle">{account.bankName || "-"}</td>
        <td className="text-center align-middle">{account.accountName}</td>
        <td className="text-center align-middle">{account.accountNumber}</td>
        <td className="text-center align-middle">
          {renderStatusBadge(account.status)}
        </td>
        <td className="text-center align-middle">
          {formatDate(account.createdAt)}
        </td>
        <td className="text-center align-middle">
          <button
            className="btn btn-sm btn-warning me-1"
            onClick={() => onEdit?.(account)}
            title="Edit"
          >
            <i className="fas fa-edit" />
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => onDelete?.(account._id)}
            title="Delete"
          >
            <i className="fas fa-trash-alt" />
          </button>
        </td>
      </tr>
    ));
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title mb-0">Payment Accounts</h3>
      </div>

      <div className="card-body table-responsive p-0">
        <table className="table table-bordered table-hover mb-0">
          <thead className="thead-light">
            <tr>
              <th className="text-center" style={{ width: "50px" }}>
                #
              </th>
              <th className="text-center">Provider</th>
              <th className="text-center">Bank Name</th>
              <th className="text-center">Account Name</th>
              <th className="text-center">Account Number</th>
              <th className="text-center">Status</th>
              <th className="text-center">Created At</th>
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

export default PaymentAccountTable;
