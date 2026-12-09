import React from "react";
import { formatCurrency, formatDateTime } from "../../utils/formatUtils";

const UserTable = ({ users = [] }) => {
  const renderRoleBadge = (role) => {
    const colorMap = {
      admin: "danger",
      user: "primary",
      staff: "info",
    };

    const color = colorMap[role?.toLowerCase()] || "secondary";

    return (
      <span className={`badge rounded-pill text-bg-${color}`}>
        {role?.toUpperCase() || "UNKNOWN"}
      </span>
    );
  };

  const renderRows = () => {
    if (users.length === 0) {
      return (
        <tr>
          <td colSpan="7" className="text-center text-muted py-3">
            No users found.
          </td>
        </tr>
      );
    }

    return users.map((user, index) => (
      <tr key={user._id}>
        <td className="text-center align-middle">{index + 1}</td>
        <td className="align-middle">{user.name}</td>
        <td className="align-middle">{user.email}</td>
        <td className="align-middle">{user.phone}</td>
        <td className="text-center align-middle">
          {renderRoleBadge(user.role)}
        </td>
        <td className="text-center align-middle">
          {formatCurrency(user.wallet)}
        </td>
        <td className="text-center align-middle">
          {formatDateTime(user.createdAt)}
        </td>
      </tr>
    ));
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title mb-0">User List</h3>
      </div>

      <div className="card-body table-responsive p-0">
        <table className="table table-bordered table-hover mb-0">
          <thead className="thead-light">
            <tr>
              <th className="text-center" style={{ width: "40px" }}>
                #
              </th>
              <th className="text-center">Name</th>
              <th className="text-center">Email</th>
              <th className="text-center">Phone</th>
              <th className="text-center">Role</th>
              <th className="text-center">Wallet</th>
              <th className="text-center">Registered</th>
            </tr>
          </thead>
          <tbody>{renderRows()}</tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;
