import React from "react";

const UserTable = ({ users = [] }) => {
  const formatDateTime = (dateTime) => {
    if (!dateTime) return "N/A";
    const date = new Date(dateTime);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  const renderRoleBadge = (role) => {
    const colorMap = {
      admin: "danger",
      user: "primary",
      staff: "info",
    };

    const color = colorMap[role?.toLowerCase()] || "secondary";

    return (
      <span className={`badge badge-pill badge-${color}`}>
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
        <td className="text-center align-middle">{renderRoleBadge(user.role)}</td>
        <td className="text-center align-middle">₱{user.wallet?.toFixed(2)}</td>
        <td className="text-center align-middle">{formatDateTime(user.createdAt)}</td>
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
              <th className="text-center" style={{ width: "40px" }}>#</th>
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
