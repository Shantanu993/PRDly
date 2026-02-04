import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import { AppError } from "./error.middleware";
import { AuthRequest } from "./auth.middleware";
import { TierLimitsUtil } from "../utils/tier-limits.util";

const prisma = new PrismaClient();

/**
 * Middleware to check if user can create a new project
 */
export const checkProjectQuota = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    // Fetch user with current project count
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        tier: true,
        projectCount: true,
        customProjectLimit: true,
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    // Check if user can create more projects
    const canCreate = TierLimitsUtil.canCreateProject(
      user.tier,
      user.projectCount,
      user.customProjectLimit,
    );

    if (!canCreate) {
      const limit = TierLimitsUtil.getProjectLimit(user.tier, user.customProjectLimit);
      const suggestedTier = TierLimitsUtil.getSuggestedTier(user.tier, user.projectCount);

      throw new AppError(
        `Project limit reached. You are on the ${user.tier} plan with a limit of ${limit} projects. Please upgrade to create more projects.`,
        403,
      );
    }

    // Attach quota info to request for later use
    req.quotaInfo = {
      tier: user.tier,
      projectCount: user.projectCount,
      projectLimit: TierLimitsUtil.getProjectLimit(user.tier, user.customProjectLimit),
      canCreate,
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Extend AuthRequest interface
declare module "./auth.middleware" {
  interface AuthRequest {
    quotaInfo?: {
      tier: string;
      projectCount: number;
      projectLimit: number;
      canCreate: boolean;
    };
  }
}
