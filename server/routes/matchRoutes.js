import { Router } from "express";
import {
  getAllMatches,
  createMatch,
  updateMatchResult,
  deleteMatch,
  getActiveMatches,
} from "../controllers/matchController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", protect, getAllMatches); 
router.post("/", protect, createMatch); 
router.put("/:id", protect, updateMatchResult); 
router.delete("/:id", protect, deleteMatch); 
router.get("/active", protect, getActiveMatches); 

export default router;
