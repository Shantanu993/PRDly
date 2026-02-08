/**
 * User domain types
 */
export interface User {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string;
  tier: UserTier;
  projectCount: number;
  customProjectLimit?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserTier {
  FREE = "FREE",
  STARTER = "STARTER",
  PROFESSIONAL = "PROFESSIONAL",
  CUSTOM = "CUSTOM",
  ENTERPRISE = "ENTERPRISE",
}

export interface UserPublic {
  id: string;
  email: string;
  name: string | null;
  tier: UserTier;
  projectCount: number;
  createdAt: Date;
}

export interface UsageQuota {
  id: string;
  userId: string;
  projectsUsed: number;
  projectsLimit: number;
  resetDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TierLimits {
  tier: UserTier;
  projectLimit: number;
  priceMonthly: number;
  priceYearly?: number;
  features: string[];
}
