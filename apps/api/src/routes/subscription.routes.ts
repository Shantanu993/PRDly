/**
 * Subscription Routes
 * Payment and subscription management endpoints
 */

import { Router } from "express";
import subscriptionController from "../controllers/subscription.controller";
import webhookController from "../controllers/webhook.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// Public routes
router.get("/pricing", subscriptionController.getPricing.bind(subscriptionController));

// Webhook endpoint (before auth middleware, with raw body for signature verification)
router.post("/webhooks/stripe", webhookController.handleWebhook.bind(webhookController));

// Protected routes - require authentication
router.use(authenticate);

// Subscription management
router.get("/status", subscriptionController.getSubscriptionStatus.bind(subscriptionController));
router.post("/checkout", subscriptionController.createCheckout.bind(subscriptionController));
router.post("/billing-portal", subscriptionController.manageBilling.bind(subscriptionController));
router.post("/cancel", subscriptionController.cancelSubscription.bind(subscriptionController));
router.post(
  "/reactivate",
  subscriptionController.reactivateSubscription.bind(subscriptionController),
);
router.get("/check-feature", subscriptionController.checkFeature.bind(subscriptionController));

export default router;
