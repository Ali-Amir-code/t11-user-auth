import express from "express";
import {
  registerController,
  verifyEmailController,
  loginController,
  refreshTokenController,
  logoutController,
  resendVerificationController
} from "../controllers/authController.js";
import { registrationValidator, loginValidator } from "../middleware/validators.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registrationValidator, registerController);
router.get("/verify", verifyEmailController); // /api/auth/verify?token=...&id=...
router.post("/resend-verification", resendVerificationController);
router.post("/login", loginValidator, loginController);
router.post("/refresh-token", refreshTokenController);
router.post("/logout", authMiddleware, logoutController);

export default router;
