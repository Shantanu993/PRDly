import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { validate } from "../middleware/validation.middleware";
import { authenticate } from "../middleware/auth.middleware";
import { authLimiter } from "../middleware/rate-limit.middleware";
import { loginSchema, registerSchema } from "@ai-pm/shared";

const router = Router();

// Public routes with rate limiting
router.post("/register", authLimiter, validate(registerSchema), AuthController.register);
router.post("/login", authLimiter, validate(loginSchema), AuthController.login);
router.post("/refresh", authLimiter, AuthController.refresh);

// Protected routes
router.post("/logout", authenticate, AuthController.logout);
router.get("/me", authenticate, AuthController.getCurrentUser);
router.patch("/profile", authenticate, AuthController.updateProfile);

export default router;
