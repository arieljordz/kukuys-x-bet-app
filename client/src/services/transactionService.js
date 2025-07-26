import api from "../api/api";

// Deposit funds with optional image proof
export const depositFunds = async (formData) => {
  try {
    const res = await api.post("/api/transactions/deposit", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Deposit failed." };
  }
};

// Withdraw funds
export const withdrawFunds = async (amount) => {
  try {
    const res = await api.post("/api/transactions/withdraw", { amount });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Withdrawal failed." };
  }
};

// Get logged-in user's transaction history
export const getUserTransactions = async () => {
  try {
    const res = await api.get("/api/transactions");
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Failed to fetch transactions." };
  }
};

// Admin: Get all transactions
export const getAllTransactions = async () => {
  try {
    const res = await api.get("/api/transactions/all");
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Failed to fetch all transactions." };
  }
};

// Admin: Approve or decline a transaction
export const verifyTransaction = async (transactionId, status, remarks = "") => {
  try {
    const res = await api.put(`/api/transactions/verify/${transactionId}`, {
      status,
      remarks,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Failed to verify transaction." };
  }
};
