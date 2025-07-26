import { Router } from "express";
import {
  deposit,
  withdraw,
  getUserTransactions,
  getAllTransactions,
  verifyTransaction,
} from "../controllers/transactionController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = Router();

router.post("/deposit", protect, upload.single("proofImage"), deposit);
router.post("/withdraw", protect, withdraw);
router.get("/my-transactions", protect, getUserTransactions);
router.get("/all", protect, adminOnly, getAllTransactions); 
router.put("/verify/:id", protect, adminOnly, verifyTransaction);

export default router;
