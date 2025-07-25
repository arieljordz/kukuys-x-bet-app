import api from "../api/api";

// Get all matches
export const getMatches = () => api.get("/api/matches");

// Create a new match
export const createMatch = (matchData) => api.post("/api/matches", matchData);

// Update match result, status, or isActive
export const updateMatch = (id, updateData) => api.put(`/api/matches/${id}`, updateData);

// (Optional) Delete match - Only if you implement this on backend
export const deleteMatch = (id) => api.delete(`/api/matches/${id}`);

// Get active matches
export const getActiveMatches = () => api.get("/api/matches/active");
