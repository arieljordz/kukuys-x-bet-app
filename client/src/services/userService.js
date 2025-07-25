import api from "../api/api";

export const getUserProfile = async () => {
  const res = await api.get("/api/users/profile");
  return res;
};

export const updateUserProfile = async (form) => {
  return await api.put("/api/users/profile", form);
};
