import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { TransactionTypeEnum, TransactionStatusEnum } from "../enums/enums.js";
import cloudinary from "../config/cloudinary.js";

/**
 * @desc Deposit funds (with optional Cloudinary image upload)
 */
export const deposit = async (req, res) => {
  try {
    const { amount, reference } = req.body;
    const userId = req.user._id; // ✅ Use _id from middleware

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Invalid deposit amount." });
    }

    let proofImage = null;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "deposit_proofs",
      });

      proofImage = {
        url: result.secure_url,
        public_id: result.public_id,
      };
    }

    const transaction = new Transaction({
      user: userId,
      type: TransactionTypeEnum.DEPOSIT,
      amount: numericAmount,
      reference,
      status: TransactionStatusEnum.PENDING,
      proofImage: proofImage?.url || null,
    });

    await transaction.save();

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
    const { amount } = req.body;
    const userId = req.user.userId;

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Invalid withdrawal amount." });
    }

    const user = await User.findById(userId);
    if (!user || user.balance < numericAmount) {
      return res.status(400).json({ message: "Insufficient balance." });
    }

    const transaction = new Transaction({
      user: userId,
      type: TransactionTypeEnum.WITHDRAW,
      amount: numericAmount,
      status: TransactionStatusEnum.APPROVED,
    });

    await transaction.save();
    await User.findByIdAndUpdate(userId, { $inc: { balance: -numericAmount } });

    res.status(201).json({
      message: "Withdrawal successful.",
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

/**
 * @desc Admin: Approve or Decline a deposit transaction
 */
export const verifyTransaction = async (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body;

  try {
    const transaction = await Transaction.findById(id).populate("user");

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (transaction.status !== "pending") {
      return res.status(400).json({ message: "Transaction already processed" });
    }

    transaction.status = status;
    transaction.remarks = remarks || "";
    await transaction.save();

    // ✅ If approved, update the user's wallet
    if (status === "approved") {
      const user = await User.findById(transaction.user._id);
      user.wallet += transaction.amount;
      await user.save();

      // ✅ Emit socket event to notify frontend about wallet update
      if (global.io) {
        global.io.emit("walletUpdated", {
          userId: user._id.toString(),
          newBalance: user.wallet,
        });
      }
    }

    res.json({ message: `Transaction ${status} successfully.` });
  } catch (err) {
    console.error("Verify error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

