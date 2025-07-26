import { useState, useCallback } from "react";
import { getBetsByMatch } from "../services/betService";

const useMatchBets = () => {
  const [matchBets, setMatchBets] = useState({});

  const refreshBetForMatch = useCallback(async (matchId) => {
    try {
      const res = await getBetsByMatch(matchId); // returns flat array
      const grouped = res.data.reduce((acc, bet) => {
        const team = bet.teamSelected;
        acc[team] = (acc[team] || 0) + bet.amount;
        return acc;
      }, {});
      setMatchBets((prev) => ({
        ...prev,
        [matchId]: grouped, // 👈 { "Team Skem": 300, "Team Kuku": 400 }
      }));
    } catch (err) {
      console.error("Failed to fetch bets for match", matchId, err);
    }
  }, []);

  const refreshBetsForAllMatches = useCallback(async (matches) => {
    try {
      const allBets = await Promise.all(
        matches.map((match) =>
          getBetsByMatch(match._id).then((res) => ({
            matchId: match._id,
            bets: res.data,
          }))
        )
      );

      const groupedBets = {};

      allBets.forEach(({ matchId, bets }) => {
        groupedBets[matchId] = bets.reduce((acc, bet) => {
          const team = bet.teamSelected;
          acc[team] = (acc[team] || 0) + bet.amount;
          return acc;
        }, {});
      });

      setMatchBets(groupedBets);
    } catch (err) {
      console.error("Failed to fetch all match bets", err);
    }
  }, []);

//   console.log("hook matchBets:", matchBets);
  return {
    matchBets,
    refreshBetForMatch,
    refreshBetsForAllMatches,
  };
};

export default useMatchBets;
