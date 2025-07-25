import React, { useEffect, useState } from "react";
import { Table, Badge } from "react-bootstrap";

const dummyBetHistory = [
  {
    id: "B001",
    team: "Team Alpha",
    amount: 100,
    odds: 1.8,
    status: "Pending",
    date: "2025-07-25 13:20",
  },
  {
    id: "B002",
    team: "Team Omega",
    amount: 150,
    odds: 2.1,
    status: "Won",
    date: "2025-07-24 16:45",
  },
  {
    id: "B003",
    team: "Team Alpha",
    amount: 200,
    odds: 1.7,
    status: "Lost",
    date: "2025-07-22 11:00",
  },
];

const statusColorMap = {
  Pending: "warning",
  Won: "success",
  Lost: "danger",
};

function BetHistory() {
  const [betHistory, setBetHistory] = useState([]);

  useEffect(() => {
    // Simulate API call
    setBetHistory(dummyBetHistory);
  }, []);

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-10">
            <div className="card shadow-sm">
              <div className="card-header bg-dark text-white">
                <h5 className="mb-0">Bet History</h5>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <Table striped hover className="mb-0">
                    <thead className="thead-dark">
                      <tr>
                        <th>#</th>
                        <th>Team</th>
                        <th>Amount (₱)</th>
                        <th>Odds</th>
                        <th>Potential Payout</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {betHistory.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="text-center py-4">
                            No bets placed yet.
                          </td>
                        </tr>
                      ) : (
                        betHistory.map((bet, index) => (
                          <tr key={bet.id}>
                            <td>{index + 1}</td>
                            <td>{bet.team}</td>
                            <td>₱{bet.amount.toFixed(2)}</td>
                            <td>{bet.odds}</td>
                            <td>₱{(bet.amount * bet.odds).toFixed(2)}</td>
                            <td>
                              <Badge bg={statusColorMap[bet.status] || "secondary"}>
                                {bet.status}
                              </Badge>
                            </td>
                            <td>{bet.date}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </div>
              <div className="card-footer text-muted text-end">
                Total Bets: {betHistory.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BetHistory;
