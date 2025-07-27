import { Router } from "express";
import {
  deposit,
  withdraw,
  getUserTransactions,
  getAllTransactions,
  approveDeposit,
  rejectDeposit,
  approveWithdrawal,
  rejectWithdrawal,
} from "../controllers/transactionController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = Router();

// router.post("/deposit", protect, upload.single("proofImage"), deposit);
// router.post("/withdraw", protect, withdraw);
// router.get("/my-transactions", protect, getUserTransactions);
// router.get("/all", protect, adminOnly, getAllTransactions);
// router.patch("/:id/approve-deposit", protect, adminOnly, approveDeposit);
// router.patch("/:id/reject-deposit", protect, adminOnly, rejectDeposit);
// router.patch("/:id/approve-withdrawal", protect, adminOnly, approveWithdrawal);
// router.patch("/:id/reject-withdrawal", protect, adminOnly, rejectWithdrawal);

router.post("/deposit", upload.single("proofImage"), deposit);
router.post("/withdraw", withdraw);
router.get("/my-transactions", getUserTransactions);
router.get("/all", adminOnly, getAllTransactions);
router.patch("/:id/approve-deposit", adminOnly, approveDeposit);
router.patch("/:id/reject-deposit", adminOnly, rejectDeposit);
router.patch("/:id/approve-withdrawal", adminOnly, approveWithdrawal);
router.patch("/:id/reject-withdrawal", adminOnly, rejectWithdrawal);

export default router;
