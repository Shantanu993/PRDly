/**
 * Feature Gating Middleware
 * Enforces subscription limits and feature access
 */

import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import stripeService from "../services/stripe.service";
import { AuthRequest } from "./auth.middleware";

const prisma = new PrismaClient();

export const requireFeature = (feature: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
      });

      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      // Check if feature is enabled for user's tier
      const isEnabled = stripeService.isFeatureEnabled(user.tier, feature as any);

      if (!isEnabled) {
        res.status(403).json({
          error: "Feature not available in your plan",
          feature,
          currentTier: user.tier,
          upgrade: true,
        });
        return;
      }

      next();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Feature check failed";
      res.status(500).json({ error: message });
    }
  };
};

export const checkProjectQuota = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    // Get user quota
    const quota = await prisma.usageQuota.findUnique({
      where: { userId: req.user.id },
    });

    if (!quota) {
      res.status(404).json({ error: "Usage quota not found" });
      return;
    }

    // Check if user has reached project limit
    if (quota.projectsUsed >= quota.projectsLimit) {
      res.status(403).json({
        error: "Project limit reached",
        projectsUsed: quota.projectsUsed,
        projectsLimit: quota.projectsLimit,
        upgrade: true,
      });
      return;
    }

    // Add quota info to request
    (req as any).quota = {
      projectsUsed: quota.projectsUsed,
      projectsLimit: quota.projectsLimit,
      projectsRemaining: quota.projectsLimit - quota.projectsUsed,
    };

    next();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Quota check failed";
    res.status(500).json({ error: message });
  }
};

export const enforceProjectLimit = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const quota = (req as any).quota;

    if (!quota) {
      res.status(500).json({ error: "Quota not loaded" });
      return;
    }

    // This middleware should run after checkProjectQuota
    next();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Project limit check failed";
    res.status(500).json({ error: message });
  }
};

export const trackUsage = (metric: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;

      // Track usage in database
      // TODO: Implement usage tracking service
      // For now, just log
      console.log(`Usage tracked: ${metric} for user ${userId}`);

      next();
    } catch (error: unknown) {
      // Don't fail request if tracking fails
      console.error("Usage tracking error:", error);
      next();
    }
  };
};

/**
 * Paywall middleware - redirect to upgrade if feature not available
 */
export const paywall = (feature: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.id) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
      });

      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      // Check if feature is enabled for user's tier
      const isEnabled = stripeService.isFeatureEnabled(user.tier, feature as any);

      if (!isEnabled) {
        // Add upgrade suggestion to request
        (req as any).upgradeRequired = {
          feature,
          currentTier: user.tier,
        };
      }

      next();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Paywall check failed";
      res.status(500).json({ error: message });
    }
  };
};
