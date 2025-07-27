import { Router } from "express";
import {
  login,
  register,
  googleLogin,
  getMe,
  logout,
} from "../controllers/authController.js";

const router = Router();

router.post("/login", login);
router.post("/register", register);
router.post("/google-login", googleLogin);
router.get("/me", getMe);
router.post("/logout", logout);

export default router;
