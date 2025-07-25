import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { placeBet, getBetsByMatch } from "../../services/betService";
import { getActiveMatches } from "../../services/matchService";

const PlaceBet = () => {
  const [matches, setMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [betAmount, setBetAmount] = useState("");
  const [placingBet, setPlacingBet] = useState(false);
  const [matchBets, setMatchBets] = useState({});
  const [potentialPayout, setPotentialPayout] = useState(0);

  // Fetch active matches
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await getActiveMatches();
        setMatches(res.data || []);
      } catch (err) {
        Swal.fire("Error", "Failed to load matches.", "error");
      } finally {
        setLoadingMatches(false);
      }
    };
    fetchMatches();
  }, []);

  // Fetch bets per match
  useEffect(() => {
    const fetchBetsTotal = async () => {
      const updatedTotals = {};
      for (const match of matches) {
        try {
          const res = await getBetsByMatch(match._id);
          const totals = res.data.reduce((acc, bet) => {
            const team = bet.teamSelected;
            const amount = parseFloat(bet.amount) || 0;
            acc[team] = (acc[team] || 0) + amount;
            return acc;
          }, {});
          updatedTotals[match._id] = totals;
        } catch (err) {
          console.error("Error fetching bets for match:", match._id);
        }
      }
      setMatchBets(updatedTotals);
    };

    if (matches.length > 0) fetchBetsTotal();
  }, [matches]);

  // Compute dynamic odds with 10% commission
  const computeOdds = (matchId, teamName) => {
    const match = matches.find((m) => m._id === matchId);
    if (!match) return null;

    const bets = matchBets[matchId] || {};
    const totalA = bets[match.teamA] || 0;
    const totalB = bets[match.teamB] || 0;

    const teamTotal = bets[teamName] || 0;
    const opponentTotal = teamName === match.teamA ? totalB : totalA;

    if (teamTotal === 0) return null;

    const rawOdds = opponentTotal / teamTotal;
    const oddsWithCommission = rawOdds * 0.9;
    return oddsWithCommission;
  };

  const computePayout = (matchId, teamName, amount) => {
    const odds = computeOdds(matchId, teamName);
    if (!odds) return 0;
    return parseFloat(amount) * odds;
  };

  const handleBetClick = (match, team) => {
    setSelectedMatch(match);
    setSelectedTeam(team);
    setBetAmount("");
    setPotentialPayout(0);
    setShowModal(true);
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setBetAmount(value);
    const payout = computePayout(selectedMatch._id, selectedTeam, value);
    setPotentialPayout(payout);
  };

  const handleConfirmBet = async () => {
    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount <= 0) {
      return Swal.fire("Invalid Amount", "Enter a valid amount.", "warning");
    }

    setPlacingBet(true);

    try {
      await placeBet(selectedMatch._id, selectedTeam, amount);

      Swal.fire({
        title: "Bet Placed!",
        html: `
          <p>You bet <strong>₱${amount.toFixed(2)}</strong> on <strong>${selectedTeam}</strong></p>
          <p>Potential Payout: <strong>₱${potentialPayout.toFixed(2)}</strong></p>
        `,
        icon: "success",
      });

      // Refresh bets for this match
      const res2 = await getBetsByMatch(selectedMatch._id);
      const totalAmountPerTeam = res2.data.reduce((acc, bet) => {
        const team = bet.teamSelected;
        const betAmount = parseFloat(bet.amount) || 0;
        acc[team] = (acc[team] || 0) + betAmount;
        return acc;
      }, {});

      setMatchBets((prev) => ({
        ...prev,
        [selectedMatch._id]: totalAmountPerTeam,
      }));

      setShowModal(false);
      setSelectedMatch(null);
      setSelectedTeam(null);
      setBetAmount("");
    } catch (err) {
      const message = err?.response?.data?.message || "Bet placement failed.";
      Swal.fire("Error", message, "error");
    } finally {
      setPlacingBet(false);
    }
  };

  const renderMatchCard = (match) => {
    const bets = matchBets[match._id] || {};

    return (
      <div key={match._id} className="col-md-8 mb-4">
        <div className="card shadow-sm">
          <div className="card-header bg-primary text-white text-center">
            <h4 className="mb-0">
              {match.teamA} <span className="text-warning">vs</span> {match.teamB}
            </h4>
            <small>Best of {match.bestOf}</small>
          </div>
          <div className="card-body row text-center">
            {[{ name: match.teamA }, { name: match.teamB }].map(({ name }, index) => {
              const odds = computeOdds(match._id, name);
              return (
                <div
                  key={name}
                  className={`col-md-6 ${index === 0 ? "border-end" : ""}`}
                >
                  <h5 className="mb-3">{name}</h5>
                  <p>
                    Total Amount Bet: <strong>₱{(bets[name] || 0).toFixed(2)}</strong>
                  </p>
                  <p>
                    Odds:{" "}
                    <strong>{odds ? odds.toFixed(2) : "Waiting for bets"}</strong>
                  </p>
                  <p className="text-muted small">
                    Bet ₱100 → Payout ₱{odds ? (100 * odds).toFixed(2) : "0.00"}
                  </p>
                  <button
                    className={`btn btn-${index === 0 ? "success" : "danger"} btn-block`}
                    onClick={() => handleBetClick(match, name)}
                  >
                    Bet on {name}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="card-footer text-center">
            <small className="text-muted">
              Match starts at: {new Date(match.startTime).toLocaleString()}
            </small>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="content">
      <div className="container-fluid">
        {/* ✅ Marquee */}
        <div className="my-3">
          <marquee className="bg-success text-white p-2 rounded">
            {matches.length > 0
              ? "🎯 Betting is now Open: place your bet!"
              : "⛔ Betting is now Closed"}
          </marquee>
        </div>

        {loadingMatches ? (
          <div className="text-center mt-5">
            <Spinner animation="border" />
            <p>Loading matches...</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center mt-5">
            <h5 className="text-muted">No upcoming matches found.</h5>
          </div>
        ) : (
          <div className="row justify-content-center">
            {matches.map(renderMatchCard)}
          </div>
        )}
      </div>

      {/* ✅ Bet Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Place Your Bet</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>
              Betting on: <strong>{selectedTeam}</strong>
            </Form.Label>
            <Form.Control
              type="number"
              min="1"
              placeholder="Enter amount (₱)"
              value={betAmount}
              onChange={handleAmountChange}
            />
            <Form.Text className="text-muted">
              Potential payout: ₱{potentialPayout.toFixed(2)}
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirmBet}
            disabled={placingBet || !betAmount || parseFloat(betAmount) <= 0}
          >
            {placingBet ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" />
                Placing...
              </>
            ) : (
              "Confirm Bet"
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  );
};

export default PlaceBet;
