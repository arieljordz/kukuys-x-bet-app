import React from "react";

const MatchTable = ({ matches = [], onEdit, onDelete }) => {
  const formatDateTime = (dateTime) => {
    if (!dateTime) return "N/A";
    const date = new Date(dateTime);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  const renderStatusBadge = (status) => {
    const colorMap = {
      upcoming: "primary",
      ongoing: "warning",
      completed: "success",
    };
    const color = colorMap[status] || "secondary";
    return (
      <span className={`badge badge-pill badge-${color}`}>
        {status || "Unknown"}
      </span>
    );
  };

  const getWinnerTeamName = (match) => {
    if (!match || !match.result) return "UNKNOWN";
    return match[match.result] || "UNKNOWN";
  };

  const renderPlayers = (players) => {
    return (
      <ul className="list-unstyled mb-0">
        {players?.map((p, i) => (
          <li key={i}>
            {p.name} - {p.role}
          </li>
        ))}
      </ul>
    );
  };

  const renderRows = () => {
    if (matches.length === 0) {
      return (
        <tr>
          <td colSpan="8" className="text-center text-muted py-3">
            No matches found.
          </td>
        </tr>
      );
    }

    return matches.map((match, index) => (
      <tr key={match._id}>
        <td className="text-center align-middle">{index + 1}</td>
        <td className="align-middle text-center">
          <strong>{match.teamA}</strong>
          {renderPlayers(match.teamAPlayers)}
        </td>
        <td className="align-middle text-center">
          <strong>{match.teamB}</strong>
          {renderPlayers(match.teamBPlayers)}
        </td>
        <td className="text-center align-middle">BO{match.bestOf}</td>
        <td className="text-center align-middle">
          {formatDateTime(match.startTime)}
        </td>
        <td className="text-center align-middle">
          {renderStatusBadge(match.status)}
        </td>
        <td className="text-center align-middle">{getWinnerTeamName(match)}</td>
        <td className="text-center align-middle">
          <button
            className="btn btn-sm btn-warning mr-1"
            onClick={() => onEdit?.(match)}
            title="Edit"
          >
            <i className="fas fa-edit" />
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => onDelete?.(match._id)}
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
        <h3 className="card-title mb-0">Match List</h3>
      </div>

      <div className="card-body table-responsive p-0">
        <table className="table table-bordered table-hover mb-0">
          <thead className="thead-light">
            <tr>
              <th className="text-center" style={{ width: "40px" }}>
                #
              </th>
              <th className="text-center">Team A</th>
              <th className="text-center">Team B</th>
              <th className="text-center">Best Of</th>
              <th className="text-center">Start Time</th>
              <th className="text-center">Status</th>
              <th className="text-center">Match Winner</th>
              <th className="text-center" style={{ width: "110px" }}>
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

export default MatchTable;
