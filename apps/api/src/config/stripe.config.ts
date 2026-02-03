/**
 * Stripe Configuration & Pricing
 * Defines subscription tiers, pricing, and Stripe product mappings
 */

const STRIPE_PRODUCTS = {
  FREE: {
    tier: "FREE",
    name: "Free Plan",
    description: "Perfect for getting started",
    pricePerMonth: 0,
    features: {
      projectsLimit: 3,
      tokensPerProject: 10000,
      aiRegenerations: 3,
      versionHistory: false,
      teamCollaboration: false,
      prioritySupport: false,
    },
    stripePriceId: null,
    stripeProductId: null,
  },
  STARTER: {
    tier: "STARTER",
    name: "Starter Plan",
    description: "For individuals and small teams",
    pricePerMonth: 29,
    features: {
      projectsLimit: null,
      tokensPerProject: 50000,
      aiRegenerations: 50,
      versionHistory: true,
      teamCollaboration: false,
      prioritySupport: false,
    },
    stripePriceId: process.env.STRIPE_PRICE_STARTER_MONTHLY,
    stripeProductId: process.env.STRIPE_STARTER_PRODUCT_ID,
  },
  PROFESSIONAL: {
    tier: "PROFESSIONAL",
    name: "Professional Plan",
    description: "For teams and enterprises",
    pricePerMonth: 99,
    features: {
      projectsLimit: null,
      tokensPerProject: 200000,
      aiRegenerations: 500,
      versionHistory: true,
      teamCollaboration: true,
      prioritySupport: true,
    },
    stripePriceId: process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY,
    stripeProductId: process.env.STRIPE_PROFESSIONAL_PRODUCT_ID,
  },
  ENTERPRISE: {
    tier: "ENTERPRISE",
    name: "Enterprise Plan",
    description: "Custom solutions for your business",
    pricePerMonth: null,
    features: {
      projectsLimit: null, // Unlimited
      tokensPerProject: null, // Unlimited
      aiRegenerations: null, // Unlimited
      versionHistory: true,
      teamCollaboration: true,
      prioritySupport: true,
    },
    stripePriceId: null,
    stripeProductId: null,
  },
};

const TIER_LIMITS = {
  FREE: {
    projects: 3,
    tokensPerMonth: 100000,
    regenerations: 3,
    canExport: false,
    canInviteTeam: false,
  },
  STARTER: {
    projects: null,
    tokensPerMonth: 500000,
    regenerations: 50,
    canExport: true,
    canInviteTeam: false,
  },
  PROFESSIONAL: {
    projects: null,
    tokensPerMonth: 2000000,
    regenerations: 500,
    canExport: true,
    canInviteTeam: true,
  },
  ENTERPRISE: {
    projects: null,
    tokensPerMonth: Infinity,
    regenerations: Infinity,
    canExport: true,
    canInviteTeam: true,
  },
  CUSTOM: {
    projects: null, // Custom limit
    tokensPerMonth: null, // Custom limit
    regenerations: null, // Custom limit
    canExport: true,
    canInviteTeam: true,
  },
};

export { STRIPE_PRODUCTS, TIER_LIMITS };
