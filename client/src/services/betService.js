import api from "../api/api";

export const placeBet = async (matchId, team, amount) => {
  return await api.post("/api/bets", {
    matchId,
    team,
    amount,
  });
};

export const getBetsByMatch = async (matchId) => {
  return await api.get(`/api/bets/match/${matchId}`);
};

export const getUserBets = async () => {
  const res = await api.get("/api/bets/my-bets");
  return res.data;
};
