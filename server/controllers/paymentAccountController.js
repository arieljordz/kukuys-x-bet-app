import PaymentAccount from "../models/PaymentAccount.js";

// @desc    Get all payment accounts
// @route   GET /api/payment-accounts
export const getPaymentAccounts = async (req, res) => {
  try {
    const accounts = await PaymentAccount.find().sort({ createdAt: -1 });
    res.json(accounts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch payment accounts" });
  }
};

// @desc    Create new payment account
// @route   POST /api/payment-accounts
export const createPaymentAccount = async (req, res) => {
  try {
    const { provider, accountName, accountNumber, status } = req.body;

    const existing = await PaymentAccount.findOne({ accountNumber });
    if (existing) {
      return res.status(400).json({ message: "Account number already exists" });
    }

    const newAccount = new PaymentAccount({
      provider,
      accountName,
      accountNumber,
      status: status || "active", // default to active if not specified
    });

    await newAccount.save();

    res.status(201).json(newAccount);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create account" });
  }
};

// @desc    Update a payment account
// @route   PUT /api/payment-accounts/:id
export const updatePaymentAccount = async (req, res) => {
  try {
    const { provider, accountName, accountNumber, status } = req.body;
    const { id } = req.params;

    const account = await PaymentAccount.findById(id);
    if (!account) return res.status(404).json({ message: "Account not found" });

    account.provider = provider;
    account.accountName = accountName;
    account.accountNumber = accountNumber;
    account.status = status;

    await account.save();
    res.json(account);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update account" });
  }
};

// @desc    Delete a payment account
// @route   DELETE /api/payment-accounts/:id
export const deletePaymentAccount = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await PaymentAccount.findById(id);
    if (!account) return res.status(404).json({ message: "Account not found" });

    await account.deleteOne();
    res.json({ message: "Account deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete account" });
  }
};
