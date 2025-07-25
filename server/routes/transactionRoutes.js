import { Router } from "express";
import {
  deposit,
  withdraw,
  getUserTransactions,
} from "../controllers/transactionController.js";
import { protect } from "../middlewares/protectMiddleware.js";

const router = Router();

router.post("/deposit", protect, deposit);
router.post("/withdraw", protect, withdraw);
router.get("/history", protect, getUserTransactions); // Get user’s transactions

export default router;
