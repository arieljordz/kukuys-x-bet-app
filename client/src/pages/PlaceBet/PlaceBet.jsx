import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useMatchSocket } from "../../context/MatchSocketContext";
import { getActiveMatches } from "../../services/matchService";
import { placeBet } from "../../services/betService";
import BetModal from "./BetModal";
import MatchCard from "./MatchCard";
import StatusBanner from "./StatusBanner";
import useMatchBets from "../../hooks/useMatchBets";
import useNow from "../../hooks/useNow";
import SectionHeaderWithHelp from "../../components/common/SectionHeaderWithHelp";
import EmptyState from "../../components/common/EmptyState";
import { SkeletonCard } from "../../components/common/Skeleton";
import { formatCurrency } from "../../utils/formatUtils";
import { notify } from "../../utils/alerts";

const PlaceBet = () => {
  const { refreshUser, user } = useAuth();
  const { socket, isConnected } = useMatchSocket();
  const { matchBets, refreshBetsForAllMatches, refreshBetForMatch } = useMatchBets();
  const now = useNow(1000);

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [pick, setPick] = useState({ match: null, team: null });
  const [showSheet, setShowSheet] = useState(false);
  const [placing, setPlacing] = useState(false);

  const fetchMatches = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await getActiveMatches();
      const data = res.data || [];
      setMatches(data);
      await refreshBetsForAllMatches(data);
    } catch (err) {
      console.error("Failed to load matches.", err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live pool updates from other bettors
  useEffect(() => {
    if (!socket || !isConnected) return;
    const onUpdate = ({ matchId }) => refreshBetForMatch(matchId);
    socket.on("matchUpdated", onUpdate);
    return () => socket.off("matchUpdated", onUpdate);
  }, [socket, isConnected, refreshBetForMatch]);

  const openBet = (match, team) => {
    setPick({ match, team });
    setShowSheet(true);
  };

  const confirmBet = async (amount) => {
    const { match, team } = pick;
    setPlacing(true);
    try {
      await placeBet(match._id, team, amount);
      await Promise.all([refreshBetForMatch(match._id), refreshUser()]);
      notify.success(`Bet placed: ${formatCurrency(amount)} on ${team}. Good luck!`);
      setShowSheet(false);
    } catch (err) {
      notify.fromError(err, "Your bet didn't go through. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  const renderBody = () => {
    if (loading) {
      return (
        <div className="kx-match-grid">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} className="d-none d-xl-block" />
        </div>
      );
    }
    if (loadError) {
      return (
        <EmptyState
          icon="fas fa-wifi"
          title="Couldn't load matches"
          message="Check your connection and try again."
          action={{ label: "Try again", onClick: fetchMatches }}
        />
      );
    }
    if (matches.length === 0) {
      return (
        <EmptyState
          icon="fas fa-calendar-xmark"
          title="No matches right now"
          message="New matches show up here as soon as they're posted. You'll get a notification too."
          action={{ label: "Learn how betting works", to: "/documentation" }}
        />
      );
    }
    return (
      <div className="kx-match-grid">
        {matches.map((match) => (
          <MatchCard
            key={match._id}
            match={match}
            matchBets={matchBets}
            onBetClick={openBet}
            now={now}
          />
        ))}
      </div>
    );
  };

  return (
    <section>
      <SectionHeaderWithHelp title="Place your bet" />
      <StatusBanner matches={matches} />
      {renderBody()}

      <BetModal
        show={showSheet}
        onClose={() => setShowSheet(false)}
        match={pick.match}
        team={pick.team}
        matchBets={matchBets}
        wallet={user?.wallet || 0}
        placing={placing}
        onConfirm={confirmBet}
      />
    </section>
  );
};

export default PlaceBet;
