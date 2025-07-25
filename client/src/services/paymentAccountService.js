import api from "../api/api";

// Get all payment accounts
export const getPaymentAccounts = async () => {
  return await api.get("/api/payment-accounts");
};

// Create a new payment account
export const createPaymentAccount = async (data) => {
  return await api.post("/api/payment-accounts", data);
};

// Update an existing payment account
export const updatePaymentAccount = async (id, data) => {
  return await api.put(`/api/payment-accounts/${id}`, data);
};

// Delete a payment account
export const deletePaymentAccount = async (id) => {
  return await api.delete(`/api/payment-accounts/${id}`);
};
