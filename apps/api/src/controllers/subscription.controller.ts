/**
 * Subscription Controller
 * HTTP handlers for subscription management and stripe checkout
 */

import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import stripeService from "../services/stripe.service";
import { STRIPE_PRODUCTS, TIER_LIMITS } from "../config/stripe.config";
import { AuthRequest } from "../middleware/auth.middleware";

const prisma = new PrismaClient();

// Validation schemas
const createCheckoutSchema = z.object({
  tier: z.enum(["STARTER", "PROFESSIONAL", "ENTERPRISE"]),
  returnUrl: z.string().url(),
});

const manageSubscriptionSchema = z.object({
  returnUrl: z.string().url(),
});

export class SubscriptionController {
  /**
   * Get pricing information
   */
  async getPricing(req: Request, res: Response): Promise<void> {
    try {
      const pricing = Object.values(STRIPE_PRODUCTS).map((product) => ({
        tier: product.tier,
        name: product.name,
        description: product.description,
        price: product.pricePerMonth,
        features: product.features,
        limits: TIER_LIMITS[product.tier as keyof typeof TIER_LIMITS],
      }));

      res.status(200).json({ pricing });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to fetch pricing";
      res.status(500).json({ error: message });
    }
  }

  /**
   * Get user's subscription status
   */
  async getSubscriptionStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const subscription = await stripeService.getUserSubscriptionStatus(req.user.id);
      const quota = await stripeService.getUserQuotaStatus(req.user.id);

      res.status(200).json({
        subscription,
        quota,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch subscription status";
      res.status(500).json({ error: message });
    }
  }

  /**
   * Create checkout session
   */
  async createCheckout(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const { tier, returnUrl } = createCheckoutSchema.parse(req.body);

      const checkoutUrl = await stripeService.createCheckoutSession(req.user.id, tier, returnUrl);

      res.status(200).json({ url: checkoutUrl });
    } catch (error: unknown) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request", details: error.errors });
        return;
      }

      const message = error instanceof Error ? error.message : "Failed to create checkout";
      res.status(500).json({ error: message });
    }
  }

  /**
   * Create billing portal session
   */
  async manageBilling(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const { returnUrl } = manageSubscriptionSchema.parse(req.body);

      const portalUrl = await stripeService.createBillingPortalSession(req.user.id, returnUrl);

      res.status(200).json({ url: portalUrl });
    } catch (error: unknown) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request", details: error.errors });
        return;
      }

      const message = error instanceof Error ? error.message : "Failed to access billing portal";
      res.status(500).json({ error: message });
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const subscription = await stripeService.getUserSubscriptionStatus(req.user.id);

      if (subscription.status === "inactive") {
        res.status(400).json({
          error: "No active subscription to cancel",
        });
        return;
      }

      const dbSubscription = await prisma.subscription.findUnique({
        where: { userId: req.user.id },
      });

      if (!dbSubscription?.stripeSubscriptionId) {
        res.status(400).json({ error: "No Stripe subscription found" });
        return;
      }

      await stripeService.cancelSubscription(dbSubscription.stripeSubscriptionId);

      res.status(200).json({
        message: "Subscription will be canceled at the end of the billing period",
        canceledAt: new Date(),
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to cancel subscription";
      res.status(500).json({ error: message });
    }
  }

  /**
   * Reactivate subscription
   */
  async reactivateSubscription(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const dbSubscription = await prisma.subscription.findUnique({
        where: { userId: req.user.id },
      });

      if (!dbSubscription?.stripeSubscriptionId) {
        res.status(400).json({ error: "No Stripe subscription found" });
        return;
      }

      await stripeService.reactivateSubscription(dbSubscription.stripeSubscriptionId);

      res.status(200).json({
        message: "Subscription reactivated",
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to reactivate subscription";
      res.status(500).json({ error: message });
    }
  }

  /**
   * Check if feature is enabled for user
   */
  async checkFeature(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const { feature } = req.query as { feature?: string };
      if (!feature) {
        res.status(400).json({ error: "Feature parameter required" });
        return;
      }

      const subscription = await stripeService.getUserSubscriptionStatus(req.user.id);
      const isEnabled = stripeService.isFeatureEnabled(
        subscription.tier,
        feature as keyof typeof TIER_LIMITS.FREE,
      );

      res.status(200).json({
        feature,
        tier: subscription.tier,
        isEnabled,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to check feature";
      res.status(500).json({ error: message });
    }
  }
}

export default new SubscriptionController();
