import { Router } from "express";
import {
  getAllMatches,
  createMatch,
  updateMatchResult,
  deleteMatch,
  getActiveMatches,
} from "../controllers/matchController.js";

const router = Router();

router.get("/", getAllMatches); // Public
router.post("/", createMatch); // Manually protect inside
router.put("/:id", updateMatchResult); // Manually protect inside
router.delete("/:id", deleteMatch); // Manually protect inside
router.get("/active", getActiveMatches); // Public

export default router;
