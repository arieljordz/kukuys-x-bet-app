import PaymentAccount from "../models/PaymentAccount.js";
import cloudinary from "../config/cloudinary.js";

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

    const newAccount = new PaymentAccount({
      provider,
      accountName,
      accountNumber,
      status,
      qrCode: req.file
        ? {
            url: req.file.path,
            public_id: req.file.filename, // CloudinaryStorage sets filename = public_id
          }
        : null,
    });

    await newAccount.save();
    res.status(201).json(newAccount);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating payment account", error: err.message });
  }
};

// @desc    Update a payment account
// @route   PUT /api/payment-accounts/:id
export const updatePaymentAccount = async (req, res) => {
  try {
    const { provider, accountName, accountNumber, status } = req.body;

    const account = await PaymentAccount.findById(req.params.id);
    if (!account) return res.status(404).json({ message: "Account not found" });

    // If new QR code is uploaded, delete the old one
    if (req.file && account.qrCode?.public_id) {
      await cloudinary.uploader.destroy(account.qrCode.public_id);
    }

    account.provider = provider;
    account.accountName = accountName;
    account.accountNumber = accountNumber;
    account.status = status;

    if (req.file) {
      account.qrCode = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }

    const updated = await account.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating payment account", error: err.message });
  }
};

// @desc    Delete a payment account
// @route   DELETE /api/payment-accounts/:id
export const deletePaymentAccount = async (req, res) => {
  try {
    const account = await PaymentAccount.findById(req.params.id);
    if (!account) return res.status(404).json({ message: "Account not found" });

    // 🔥 Delete QR image from Cloudinary if it exists
    if (account.qrCode?.public_id) {
      await cloudinary.uploader.destroy(account.qrCode.public_id);
    }

    await account.deleteOne();
    res.json({ message: "Payment account deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting payment account", error: err.message });
  }
};
