/**
 * Subscription and payment types
 */

import type { UserTier } from "./user.types";

// User tier types
export type SubscriptionStatusType = "active" | "inactive" | "past_due" | "canceled";

// Subscription models
export interface Subscription {
  id: string;
  userId: string;
  stripeCustomerId: string;
  stripeSubscriptionId?: string | null;
  stripePriceId?: string | null;
  status: SubscriptionStatusType;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum SubscriptionStatus {
  ACTIVE = "ACTIVE",
  PAST_DUE = "PAST_DUE",
  CANCELED = "CANCELED",
  INCOMPLETE = "INCOMPLETE",
  TRIALING = "TRIALING",
}

export interface PaymentIntent {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripePaymentIntentId: string;
  createdAt: Date;
}

export enum PaymentStatus {
  PENDING = "PENDING",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
  CANCELED = "CANCELED",
}

// Pricing and features
export interface PricingTier {
  tier: UserTier;
  name: string;
  description: string;
  price: number | null;
  features: TierFeatures;
}

export interface TierFeatures {
  projectsLimit: number | null;
  tokensPerProject: number | null;
  aiRegenerations: number | null;
  versionHistory: boolean;
  teamCollaboration: boolean;
  prioritySupport: boolean;
}

export interface FeatureQuotaLimits {
  projects: number | null;
  tokensPerMonth: number | null;
  regenerations: number | null;
  canExport: boolean;
  canInviteTeam: boolean;
}

// Checkout and billing
export interface CheckoutRequest {
  tier: "STARTER" | "PROFESSIONAL" | "ENTERPRISE";
  returnUrl: string;
}

export interface CheckoutResponse {
  url: string;
}

export interface BillingPortalRequest {
  returnUrl: string;
}

export interface BillingPortalResponse {
  url: string;
}

// API responses
export interface SubscriptionStatusResponse {
  subscription: {
    tier: UserTier;
    status: SubscriptionStatusType;
    periodEnd?: Date;
    canceled?: boolean;
  };
  quota: UsageQuotas;
}

export interface UsageQuotas {
  tier: UserTier;
  projectsUsed: number;
  projectsLimit: number;
  canCreateProject: boolean;
  projectsRemaining: number;
}

export interface FeatureCheckResponse {
  feature: string;
  tier: UserTier;
  isEnabled: boolean;
}

// Paywall and upgrade
export interface PaywallData {
  feature: string;
  currentTier: UserTier;
  requiredTier?: UserTier;
  upgradeUrl?: string;
}

export interface UpgradePromptData {
  reason: "project_limit" | "feature_not_available" | "token_limit" | string;
  currentTier: UserTier;
  requiredTier?: UserTier;
  nextTier?: PricingTier;
}
