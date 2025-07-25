import React from "react";

const PaymentAccountRow = ({ account, onEdit, onDelete }) => {
  return (
    <tr>
      <td>{account.provider}</td>
      <td>{account.accountName}</td>
      <td>{account.accountNumber}</td>
      <td>
        <span
          className={`badge ${
            account.status === "active" ? "badge-success" : "badge-secondary"
          }`}
        >
          {account.status}
        </span>
      </td>
      <td>
        <button
          className="btn btn-sm btn-info mr-2"
          onClick={() => onEdit(account)}
        >
          Edit
        </button>
        <button
          className="btn btn-sm btn-danger"
          onClick={() => onDelete(account._id)}
        >
          Delete
        </button>
      </td>
    </tr>
  );
};

export default PaymentAccountRow;
