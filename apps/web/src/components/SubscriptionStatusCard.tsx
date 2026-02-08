"use client";

/**
 * Subscription Status Card
 * Displays current plan and usage metrics
 */

import React, { useEffect, useState } from "react";
import useSubscriptionStore from "@/store/subscription.store";
import { UserTier } from "@ai-pm/shared";
import { useAuth } from "@/contexts/AuthContext";

interface SubscriptionStatusCardProps {
  onUpgradeClick?: () => void;
  compact?: boolean;
}

const tierColors: Record<UserTier, { bg: string; text: string; border: string }> = {
  FREE: { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
  STARTER: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  PROFESSIONAL: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  ENTERPRISE: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  CUSTOM: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
};

export const SubscriptionStatusCard: React.FC<SubscriptionStatusCardProps> = ({
  onUpgradeClick,
  compact = false,
}) => {
  const { accessToken } = useAuth();
  const {
    subscriptionStatus,
    isLoading,
    fetchSubscriptionStatus,
    createBillingPortalSession,
    cancelSubscription,
    reactivateSubscription,
  } = useSubscriptionStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!subscriptionStatus && accessToken) {
      fetchSubscriptionStatus(accessToken);
    }
  }, [subscriptionStatus, fetchSubscriptionStatus, accessToken]);

  if (!mounted || isLoading) {
    return <div className="animate-pulse bg-slate-100 rounded-lg h-20"></div>;
  }

  if (!subscriptionStatus) {
    return null;
  }

  const { subscription, quota } = subscriptionStatus;
  const tierColor = tierColors[subscription.tier];
  const percentUsed = Math.round((quota.projectsUsed / quota.projectsLimit) * 100);
  const isWarning = percentUsed >= 80;

  if (compact) {
    return (
      <div className={`rounded-lg border ${tierColor.border} ${tierColor.bg} p-3`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-600">Current Plan</p>
            <p className={`text-sm font-bold ${tierColor.text}`}>{subscription.tier}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-600">
              {quota.projectsUsed}/{quota.projectsLimit} Projects
            </p>
            <p className={`text-xs font-bold ${isWarning ? "text-red-600" : tierColor.text}`}>
              {percentUsed}% used
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border ${tierColor.border} ${tierColor.bg} p-6`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-600">Current Plan</h3>
          <p className={`text-2xl font-bold ${tierColor.text}`}>{subscription.tier}</p>
        </div>
        <div className={`text-3xl`}>
          {subscription.tier === "FREE" && "🎯"}
          {subscription.tier === "STARTER" && "⭐"}
          {subscription.tier === "PROFESSIONAL" && "🚀"}
          {subscription.tier === "ENTERPRISE" && "👑"}
          {subscription.tier === "CUSTOM" && "✨"}
        </div>
      </div>

      {/* Status info */}
      <div className="mb-4 space-y-2 text-sm">
        {subscription.status === "active" ? (
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-green-500"></span>
            <span className="text-slate-700">
              Active subscription
              {subscription.periodEnd && (
                <span className="ml-1 font-semibold">
                  (renews {new Date(subscription.periodEnd).toLocaleDateString()})
                </span>
              )}
            </span>
          </div>
        ) : subscription.status === "canceled" ? (
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-500"></span>
            <span className={tierColor.text}>
              Canceled at period end
              {subscription.periodEnd && (
                <span className="ml-1 font-semibold">
                  (ends {new Date(subscription.periodEnd).toLocaleDateString()})
                </span>
              )}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-slate-400"></span>
            <span className="text-slate-700">No active subscription</span>
          </div>
        )}
      </div>

      {/* Usage meter */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-700">Projects Used</span>
          <span className={`text-sm font-bold ${isWarning ? "text-red-600" : tierColor.text}`}>
            {quota.projectsUsed} of {quota.projectsLimit}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full transition-all ${isWarning ? "bg-red-500" : "bg-blue-500"}`}
            style={{ width: `${Math.min(percentUsed, 100)}%` }}
          ></div>
        </div>
        {isWarning && (
          <p className="text-xs text-red-600 mt-1 font-semibold">
            ⚠️ Approaching limit. Upgrade to continue.
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        {subscription.tier !== "FREE" && !subscription.canceled && (
          <button
            onClick={async () => {
              if (!accessToken) return;
              const url = await createBillingPortalSession(accessToken, window.location.href);
              window.location.href = url;
            }}
            className="flex-1 px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-lg text-sm font-semibold transition-colors"
          >
            Manage Billing
          </button>
        )}

        {subscription.tier === "FREE" && (
          <button
            onClick={onUpgradeClick}
            className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors"
          >
            Upgrade Now
          </button>
        )}

        {subscription.canceled && (
          <button
            onClick={async () => {
              if (!accessToken) return;
              await reactivateSubscription(accessToken);
            }}
            className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition-colors"
          >
            Reactivate
          </button>
        )}

        {subscription.tier !== "FREE" && !subscription.canceled && (
          <button
            onClick={async () => {
              if (!accessToken) return;
              await cancelSubscription(accessToken);
            }}
            className="flex-1 px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-semibold transition-colors"
          >
            Cancel Plan
          </button>
        )}
      </div>
    </div>
  );
};

export default SubscriptionStatusCard;
