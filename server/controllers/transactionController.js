import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import WalletLog from "../models/WalletLog.js";
import { TransactionTypeEnum, TransactionStatusEnum } from "../enums/enums.js";
import cloudinary from "../config/cloudinary.js";

/**
 * @desc Deposit funds (with optional Cloudinary image upload)
 */
export const deposit = async (req, res) => {
  try {
    const { amount, reference } = req.body;
    const userId = req.user._id;

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Invalid deposit amount." });
    }

    let proofImageUrl = null;
    let proofImageId = null;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "deposit_proofs",
      });
      proofImageUrl = result.secure_url;
      proofImageId = result.public_id;
    }

    const transaction = await Transaction.create({
      user: userId,
      type: TransactionTypeEnum.DEPOSIT,
      amount: numericAmount,
      reference,
      status: TransactionStatusEnum.PENDING,
      proofImage: proofImageUrl,
    });

    res.status(201).json({
      message: "Deposit request submitted successfully.",
      transaction,
    });
  } catch (err) {
    console.error("Deposit error:", err);
    res.status(500).json({ message: "Deposit failed." });
  }
};

/**
 * @desc Withdraw funds (auto-approved)
 */
export const withdraw = async (req, res) => {
  try {
    const { amount, paymentType, accountNumber, bankName, remarks } = req.body;
    const userId = req.user._id;

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Invalid withdrawal amount." });
    }

    if (!paymentType || !accountNumber) {
      return res
        .status(400)
        .json({ message: "Payment type and account number are required." });
    }

    if (paymentType === "Bank Transfer" && !bankName?.trim()) {
      return res
        .status(400)
        .json({ message: "Bank name is required for bank transfers." });
    }

    const user = await User.findById(userId);
    if (!user || user.wallet < numericAmount) {
      return res.status(400).json({ message: "Insufficient wallet balance." });
    }

    const transaction = new Transaction({
      user: userId,
      type: TransactionTypeEnum.WITHDRAW,
      amount: numericAmount,
      status: TransactionStatusEnum.PENDING,
      paymentDetails: {
        paymentType,
        accountNumber,
        bankName: paymentType === "Bank Transfer" ? bankName : undefined,
      },
      remarks,
    });

    await transaction.save();

    res.status(201).json({
      message: "Withdrawal request submitted for approval.",
      transaction,
    });
  } catch (err) {
    console.error("Withdrawal error:", err);
    res.status(500).json({ message: "Withdrawal failed." });
  }
};

/**
 * @desc Get logged-in user's transaction history
 */
export const getUserTransactions = async (req, res) => {
  try {
    const userId = req.user.userId;

    const transactions = await Transaction.find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(transactions);
  } catch (err) {
    console.error("Fetch user transactions error:", err);
    res.status(500).json({ message: "Failed to fetch transactions." });
  }
};

/**
 * @desc Admin: Get all transactions
 */
export const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(transactions);
  } catch (err) {
    console.error("Fetch all transactions error:", err);
    res.status(500).json({ message: "Failed to fetch all transactions." });
  }
};

export const approveDeposit = async (req, res) => {
  const { id } = req.params;
  const { remarks } = req.body;

  try {
    const transaction = await Transaction.findById(id).populate("user");

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (transaction.status !== TransactionStatusEnum.PENDING) {
      return res.status(400).json({ message: "Transaction already processed" });
    }

    const user = transaction.user;
    const beforeBalance = user.wallet;
    user.wallet += transaction.amount;
    const afterBalance = user.wallet;

    await user.save();

    // ✅ Wallet log
    await WalletLog.create({
      user: user._id,
      type: "credit",
      amount: transaction.amount,
      beforeBalance,
      afterBalance,
      reference: transaction._id,
      remarks: remarks || "Deposit approved",
    });

    // ✅ Update transaction
    transaction.status = TransactionStatusEnum.APPROVED;
    transaction.remarks = remarks || "";
    transaction.verifiedBy = req.user.userId;
    transaction.verifiedAt = new Date();
    await transaction.save();

    // ✅ Emit wallet update
    if (global.io) {
      global.io.emit("walletUpdated", {
        userId: user._id.toString(),
        newBalance: user.wallet,
      });
    }

    res.json({ message: "Deposit approved successfully." });
  } catch (err) {
    console.error("Approve deposit error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const rejectDeposit = async (req, res) => {
  const { id } = req.params;
  const { remarks } = req.body;

  try {
    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (transaction.status !== TransactionStatusEnum.PENDING) {
      return res.status(400).json({ message: "Transaction already processed" });
    }

    transaction.status = TransactionStatusEnum.REJECTED;
    transaction.remarks = remarks || "Rejected by admin";
    transaction.verifiedBy = req.user.userId;
    transaction.verifiedAt = new Date();
    await transaction.save();

    res.json({ message: "Deposit rejected successfully." });
  } catch (err) {
    console.error("Reject deposit error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const approveWithdrawal = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findById(id);
    if (!transaction || transaction.type !== "withdraw") {
      return res.status(404).json({ message: "Withdrawal not found" });
    }

    if (transaction.status !== TransactionStatusEnum.PENDING) {
      return res.status(400).json({ message: "Already processed" });
    }

    const user = await User.findById(transaction.user);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.wallet < transaction.amount) {
      return res.status(400).json({ message: "Insufficient wallet balance" });
    }

    const beforeBalance = user.wallet;
    const amount = transaction.amount;
    const afterBalance = beforeBalance - amount;

    // 🟢 Update user wallet
    user.wallet = afterBalance;
    await user.save();

    // 🟢 Update transaction
    transaction.status = TransactionStatusEnum.APPROVED;
    transaction.verifiedBy = req.user.userId;
    transaction.verifiedAt = new Date();
    await transaction.save();

    // 🟢 Log wallet transaction
    await WalletLog.create({
      user: user._id,
      type: "debit",
      amount,
      beforeBalance,
      afterBalance,
      reference: transaction._id,
      remarks: "Withdrawal approved",
    });

    res.status(200).json({ message: "Withdrawal approved", transaction });
  } catch (err) {
    console.error("Error approving withdrawal:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const rejectWithdrawal = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks } = req.body;

    const transaction = await Transaction.findById(id);
    if (!transaction || transaction.type !== "withdraw") {
      return res.status(404).json({ message: "Withdrawal not found" });
    }

    if (transaction.status !== TransactionStatusEnum.PENDING) {
      return res.status(400).json({ message: "Withdrawal already processed" });
    }

    transaction.status = TransactionStatusEnum.REJECTED;
    transaction.verifiedBy = req.user.userId;
    transaction.verifiedAt = new Date();
    transaction.remarks = remarks || "Rejected by admin";
    await transaction.save();

    res.status(200).json({ message: "Withdrawal rejected", transaction });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getWalletLogs = async (req, res) => {
  const { userId } = req.params;

  const logs = await WalletLog.find({ user: userId }).sort({ createdAt: -1 });

  res.status(200).json(logs);
};
