import { Router } from "express";
import {
  placeBet,
  getUserBets,
  getBetsByMatch,
} from "../controllers/betController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

// router.post("/", protect, placeBet);        // Place a bet
// router.get("/my-bets", protect, getUserBets); // Get logged-in user's bet history
// router.get("/match/:matchId", getBetsByMatch);

router.post("/", placeBet); // Place a bet
router.get("/my-bets", getUserBets); // Get logged-in user's bet history
router.get("/match/:matchId", getBetsByMatch);

export default router;
