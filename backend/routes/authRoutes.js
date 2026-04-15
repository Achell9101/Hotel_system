import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentSession,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/me", requireAuth, getCurrentSession);

export default router;
