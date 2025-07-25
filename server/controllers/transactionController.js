import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

// Deposit funds
export const deposit = async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user.userId;

    const transaction = new Transaction({ user: userId, type: "deposit", amount });
    await transaction.save();

    await User.findByIdAndUpdate(userId, { $inc: { balance: amount } });

    res.status(201).json(transaction);
  } catch (err) {
    res.status(400).json({ message: "Deposit failed" });
  }
};

// Withdraw funds
export const withdraw = async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (user.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    const transaction = new Transaction({ user: userId, type: "withdraw", amount });
    await transaction.save();

    await User.findByIdAndUpdate(userId, { $inc: { balance: -amount } });

    res.status(201).json(transaction);
  } catch (err) {
    res.status(400).json({ message: "Withdrawal failed" });
  }
};

// Get transaction history
export const getUserTransactions = async (req, res) => {
  try {
    const userId = req.user.userId;
    const transactions = await Transaction.find({ user: userId }).sort({ createdAt: -1 });
    res.status(200).json(transactions);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
};
