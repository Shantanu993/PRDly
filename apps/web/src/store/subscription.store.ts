"use client";

/**
 * Subscription Store
 * Zustand store for managing subscription and billing state
 */

import { create } from "zustand";
import { UserTier, SubscriptionStatusResponse, UsageQuotas, PricingTier } from "@ai-pm/shared";

const API_BASE = `${process.env.NEXT_PUBLIC_API_URL}/v1` || "http://localhost:4000/api/v1";

interface SubscriptionState {
  // State
  tier: UserTier;
  subscriptionStatus: SubscriptionStatusResponse | null;
  quotas: UsageQuotas | null;
  pricing: PricingTier[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchSubscriptionStatus: (accessToken: string) => Promise<void>;
  fetchPricing: () => Promise<void>;
  createCheckoutSession: (accessToken: string, tier: string, returnUrl: string) => Promise<string>;
  createBillingPortalSession: (accessToken: string, returnUrl: string) => Promise<string>;
  cancelSubscription: (accessToken: string) => Promise<void>;
  reactivateSubscription: (accessToken: string) => Promise<void>;
  checkFeature: (accessToken: string, feature: string) => Promise<boolean>;
  clearError: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  tier: "FREE",
  subscriptionStatus: null,
  quotas: null,
  pricing: [],
  isLoading: false,
  error: null,

  fetchSubscriptionStatus: async (accessToken: string) => {
    try {
      set({ isLoading: true, error: null });

      const res = await fetch(`${API_BASE}/subscription/status`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch subscription status");
      }

      const data: SubscriptionStatusResponse = await res.json();
      set({
        subscriptionStatus: data,
        quotas: data.quota,
        tier: data.subscription.tier,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchPricing: async () => {
    try {
      set({ isLoading: true, error: null });

      const res = await fetch(`${API_BASE}/subscription/pricing`);

      if (!res.ok) {
        throw new Error("Failed to fetch pricing");
      }

      const data = await res.json();
      set({ pricing: data.pricing || [] });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  createCheckoutSession: async (accessToken: string, tier: string, returnUrl: string) => {
    try {
      set({ isLoading: true, error: null });

      const res = await fetch(`${API_BASE}/subscription/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
        body: JSON.stringify({ tier, returnUrl }),
      });

      if (!res.ok) {
        throw new Error("Failed to create checkout session");
      }

      const data = await res.json();
      set({ isLoading: false });
      return data.url;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  createBillingPortalSession: async (accessToken: string, returnUrl: string) => {
    try {
      set({ isLoading: true, error: null });

      const res = await fetch(`${API_BASE}/subscription/billing-portal`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
        body: JSON.stringify({ returnUrl }),
      });

      if (!res.ok) {
        throw new Error("Failed to create billing portal session");
      }

      const data = await res.json();
      set({ isLoading: false });
      return data.url;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  cancelSubscription: async (accessToken: string) => {
    try {
      set({ isLoading: true, error: null });

      const res = await fetch(`${API_BASE}/subscription/cancel`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to cancel subscription");
      }

      // Refresh status
      await get().fetchSubscriptionStatus(accessToken);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  reactivateSubscription: async (accessToken: string) => {
    try {
      set({ isLoading: true, error: null });

      const res = await fetch(`${API_BASE}/subscription/reactivate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to reactivate subscription");
      }

      // Refresh status
      await get().fetchSubscriptionStatus(accessToken);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  checkFeature: async (accessToken: string, feature: string) => {
    try {
      const res = await fetch(
        `${API_BASE}/subscription/check-feature?feature=${encodeURIComponent(feature)}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          credentials: "include",
        },
      );

      if (!res.ok) {
        return false;
      }

      const data = await res.json();
      return data.isEnabled;
    } catch (error: unknown) {
      console.error("Feature check failed:", error);
      return false;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useSubscriptionStore;
