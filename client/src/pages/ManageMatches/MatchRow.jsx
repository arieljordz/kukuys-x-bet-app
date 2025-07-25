import React from "react";

const MatchRow = ({ match, onEdit, onDelete }) => (
  <tr>
    <td>{match.teamA}</td>
    <td>{match.teamB}</td>
    <td>{match.bestOf}</td>
    <td>
      A: {match.odds.teamA} / B: {match.odds.teamB}
    </td>
    <td>{new Date(match.startTime).toLocaleString()}</td>
    <td>{match.status}</td>
    <td>{match.result || "-"}</td>
    <td>
      <button
        className="btn btn-sm btn-info mr-2"
        onClick={() => onEdit(match)}
      >
        Edit
      </button>
      <button
        className="btn btn-sm btn-danger"
        onClick={() => onDelete(match._id)}
      >
        Delete
      </button>
    </td>
  </tr>
);

export default MatchRow;
