import { UserTier } from "@prisma/client";

export interface TierConfig {
  projectLimit: number;
  priceMonthly: number;
  priceYearly?: number;
  features: string[];
  stripePriceId?: string;
}

export const TIER_LIMITS: Record<UserTier, TierConfig> = {
  [UserTier.FREE]: {
    projectLimit: 3,
    priceMonthly: 0,
    features: ["3 projects", "Basic PRD generation", "Community support"],
  },
  [UserTier.STARTER]: {
    projectLimit: -1, // Unlimited
    priceMonthly: 29,
    priceYearly: 290, // ~24/mo
    stripePriceId: process.env.STRIPE_PRICE_STARTER_MONTHLY,
    features: [
      "Unlimited projects",
      "Advanced PRD generation",
      "Priority support",
      "Export to PDF/Markdown",
    ],
  },
  [UserTier.PROFESSIONAL]: {
    projectLimit: -1, // Unlimited
    priceMonthly: 99,
    priceYearly: 990, // ~83/mo
    stripePriceId: process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY,
    features: [
      "Unlimited projects",
      "Advanced PRD generation",
      "Priority support",
      "Export to PDF/Markdown",
      "Team collaboration (coming soon)",
      "Custom branding",
    ],
  },
  [UserTier.CUSTOM]: {
    projectLimit: 50, // Default, can be overridden
    priceMonthly: 99,
    features: [
      "Custom project limit",
      "All features",
      "Dedicated support",
      "Custom integrations",
      "SLA guarantee",
    ],
  },
  [UserTier.ENTERPRISE]: {
    projectLimit: -1, // Unlimited
    priceMonthly: 0, // Contact sales
    features: [
      "Unlimited projects",
      "All features",
      "Dedicated account manager",
      "Custom integrations",
      "SLA guarantee",
      "On-premise deployment option",
      "SSO/SAML",
    ],
  },
};

export class TierLimitsUtil {
  /**
   * Get project limit for a user's tier
   */
  static getProjectLimit(tier: UserTier, customLimit?: number | null): number {
    if (tier === UserTier.CUSTOM && customLimit) {
      return customLimit;
    }

    const config = TIER_LIMITS[tier];
    return config.projectLimit;
  }

  /**
   * Check if tier has unlimited projects
   */
  static isUnlimited(tier: UserTier): boolean {
    const config = TIER_LIMITS[tier];
    return tier === UserTier.ENTERPRISE || config.projectLimit < 0;
  }

  /**
   * Check if user can create more projects
   */
  static canCreateProject(
    tier: UserTier,
    currentCount: number,
    customLimit?: number | null,
  ): boolean {
    if (this.isUnlimited(tier)) {
      return true;
    }

    const limit = this.getProjectLimit(tier, customLimit);
    return currentCount < limit;
  }

  /**
   * Get remaining projects for user
   */
  static getRemainingProjects(
    tier: UserTier,
    currentCount: number,
    customLimit?: number | null,
  ): number | "unlimited" {
    if (this.isUnlimited(tier)) {
      return "unlimited";
    }

    const limit = this.getProjectLimit(tier, customLimit);
    return Math.max(0, limit - currentCount);
  }

  /**
   * Get tier configuration
   */
  static getTierConfig(tier: UserTier): TierConfig {
    return TIER_LIMITS[tier];
  }

  /**
   * Get all tier configurations (for pricing page)
   */
  static getAllTiers(): Array<{ tier: UserTier; config: TierConfig }> {
    return Object.entries(TIER_LIMITS).map(([tier, config]) => ({
      tier: tier as UserTier,
      config,
    }));
  }

  /**
   * Get upgrade suggestion based on current usage
   */
  static getSuggestedTier(currentTier: UserTier, projectCount: number): UserTier | null {
    if (this.isUnlimited(currentTier)) {
      return null;
    }

    const currentLimit = this.getProjectLimit(currentTier);

    if (projectCount < currentLimit) {
      return null; // No upgrade needed
    }

    // Suggest next tier
    const tiers = [
      UserTier.FREE,
      UserTier.STARTER,
      UserTier.PROFESSIONAL,
      UserTier.CUSTOM,
      UserTier.ENTERPRISE,
    ];
    const currentIndex = tiers.indexOf(currentTier);

    if (currentIndex < tiers.length - 1) {
      return tiers[currentIndex + 1];
    }

    return null;
  }
}
