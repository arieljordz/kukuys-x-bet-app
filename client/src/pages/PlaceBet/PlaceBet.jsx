import React, { useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { useAuth } from "../../context/AuthContext";
import { useMatchSocket } from "../../context/MatchSocketContext";
import { getActiveMatches } from "../../services/matchService";
import { placeBet } from "../../services/betService";
import BetModal from "./BetModal";
import MatchCard from "./MatchCard";
import useMatchBets from "../../hooks/useMatchBets";
import { computePayout } from "../../utils/betUtils";

const PlaceBet = () => {
  const { refreshUser, user } = useAuth();
  const { socket, isConnected } = useMatchSocket();
  const { matchBets, refreshBetsForAllMatches, refreshBetForMatch } =
    useMatchBets();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [betAmount, setBetAmount] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [placingBet, setPlacingBet] = useState(false);

  // console.log("palce bet matchBets:", matchBets);

  useEffect(() => {
    if (matches.length > 0) {
      refreshBetsForAllMatches(matches); 
    }
  }, [matches]);

  // Load matches and refresh all bets
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await getActiveMatches();
        const matchData = res.data || [];
        setMatches(matchData);
        await refreshBetsForAllMatches(matchData);
      } catch (err) {
        // Swal.fire("Error", "Failed to load matches.", "error");
        console.error("Failed to load matches.", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [refreshBetsForAllMatches]);

  // Listen for real-time updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleMatchUpdate = ({ matchId }) => refreshBetForMatch(matchId);

    socket.on("matchUpdated", handleMatchUpdate);
    return () => socket.off("matchUpdated", handleMatchUpdate);
  }, [socket, isConnected, refreshBetForMatch]);

  const handleBetClick = (match, team) => {
    setSelectedMatch(match);
    setSelectedTeam(team);
    setBetAmount("");
    setShowModal(true);
  };

  const handleConfirmBet = async () => {
    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount <= 0) {
      return Swal.fire("Invalid Amount", "Enter a valid amount.", "warning");
    }

    setPlacingBet(true);

    try {
      await placeBet(selectedMatch._id, selectedTeam, amount);
      await refreshBetForMatch(selectedMatch._id);
      await refreshUser();

      Swal.fire({
        title: "Bet Placed!",
        html: `
          <p>You bet <strong>₱${amount.toFixed(
            2
          )}</strong> on <strong>${selectedTeam}</strong></p>
          <p>Potential Payout: <strong>₱${computePayout(
            matchBets,
            selectedMatch,
            selectedTeam,
            amount
          ).toFixed(2)}</strong></p>
        `,
        icon: "success",
      });

      setShowModal(false);
    } catch (err) {
      Swal.fire(
        "Error",
        err?.response?.data?.message || "Bet failed.",
        "error"
      );
    } finally {
      setPlacingBet(false);
    }
  };

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="my-3">
          <marquee
            className={`p-2 rounded text-white ${
              matches.length === 0
                ? "bg-secondary"
                : matches.some((m) => m.status === "upcoming")
                ? "bg-success"
                : "bg-danger"
            }`}
          >
            {matches.length === 0
              ? "📭 No upcoming match!"
              : matches.some((m) => m.status === "upcoming")
              ? "🎯 Betting is now Open: place your bet!"
              : "⛔ Betting is now Closed"}
          </marquee>
        </div>

        {loading ? (
          <div className="text-center mt-5">
            <Spinner animation="border" />
            <p>Loading matches...</p>
          </div>
        ) : (
          <div className="row justify-content-center">
            {matches.map((match) => (
              <MatchCard
                key={match._id}
                match={match}
                matchBets={matchBets}
                onBetClick={handleBetClick}
              />
            ))}
          </div>
        )}
      </div>

      <BetModal
        show={showModal}
        onClose={() => setShowModal(false)}
        teamName={selectedTeam}
        betAmount={betAmount}
        setBetAmount={setBetAmount}
        handleConfirmBet={handleConfirmBet}
        placingBet={placingBet}
        potentialPayout={
          selectedMatch && selectedTeam && betAmount
            ? computePayout(matchBets, selectedMatch, selectedTeam, betAmount)
            : 0
        }
        userWallet={user?.wallet || 0}
      />
    </section>
  );
};

export default PlaceBet;
