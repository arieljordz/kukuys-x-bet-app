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
export const withdrawFunds = async ({
  amount,
  paymentType,
  accountNumber,
  bankName,
  remarks,
}) => {
  try {
    const res = await api.post("/api/transactions/withdraw", {
      amount,
      paymentType,
      accountNumber,
      bankName,
      remarks,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Withdrawal request failed." };
  }
};

// Get logged-in user's transaction history
export const getUserTransactions = async () => {
  try {
    const res = await api.get("/api/transactions/my-transactions");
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
    throw (
      err.response?.data || { message: "Failed to fetch all transactions." }
    );
  }
};

export const approveDeposit = async (transactionId, remarks = "") => {
  try {
    const res = await api.patch(
      `/api/transactions/${transactionId}/approve-deposit`,
      {
        remarks,
      }
    );
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Failed to approve deposit." };
  }
};

export const rejectDeposit = async (transactionId, remarks = "") => {
  try {
    const res = await api.patch(
      `/api/transactions/${transactionId}/reject-deposit`,
      {
        remarks,
      }
    );
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Failed to reject deposit." };
  }
};

export const approveWithdrawal = async (transactionId, remarks = "") => {
  try {
    const res = await api.patch(
      `/api/transactions/${transactionId}/approve-withdrawal`,
      {
        remarks,
      }
    );
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Failed to approve withdrawal." };
  }
};

export const rejectWithdrawal = async (transactionId, remarks = "") => {
  try {
    const res = await api.patch(
      `/api/transactions/${transactionId}/reject-withdrawal`,
      {
        remarks,
      }
    );
    return res.data;
  } catch (err) {
    throw err.response?.data || { message: "Failed to reject withdrawal." };
  }
};
