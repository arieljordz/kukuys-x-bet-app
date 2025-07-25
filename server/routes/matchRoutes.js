import { Router } from "express";
import {
  getAllMatches,
  createMatch,
  updateMatchResult,
  deleteMatch,
  getActiveMatches,
} from "../controllers/matchController.js";
import { protect } from "../middlewares/protectMiddleware.js";

const router = Router();

router.get("/", getAllMatches); // Public
router.post("/", protect, createMatch); // Admin or authenticated
router.put("/:id", protect, updateMatchResult); // Admin or authenticated
router.delete("/:id", protect, deleteMatch); // Delete a match
router.get("/active", getActiveMatches);

export default router;
