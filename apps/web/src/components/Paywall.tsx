"use client";

/**
 * Paywall Component
 * Shows feature gating message when user needs upgrade
 */

import React, { useState } from "react";
import { UserTier } from "@ai-pm/shared";

interface PaywallProps {
  feature: string;
  currentTier: UserTier;
  reason?: string;
  onUpgradeClick?: () => void;
  showBackground?: boolean;
}

export const Paywall: React.FC<PaywallProps> = ({
  feature,
  currentTier,
  reason,
  onUpgradeClick,
  showBackground = true,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const featureLabels: Record<string, string> = {
    teamCollaboration: "Team Collaboration",
    versionHistory: "Version History",
    prioritySupport: "Priority Support",
    canExport: "Export to PDF",
    canInviteTeam: "Invite Team Members",
  };

  const tierUpgrades: Record<UserTier, string> = {
    FREE: "STARTER",
    STARTER: "PROFESSIONAL",
    PROFESSIONAL: "ENTERPRISE",
    ENTERPRISE: "ENTERPRISE",
    CUSTOM: "ENTERPRISE",
  };

  const handleUpgrade = async () => {
    setIsLoading(true);
    onUpgradeClick?.();
  };

  const Container = showBackground
    ? ({ children }: { children: React.ReactNode }) => (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          {children}
        </div>
      )
    : ({ children }: { children: React.ReactNode }) => <>{children}</>;

  return (
    <Container>
      <div className="bg-white rounded-lg shadow-2xl max-w-sm w-full">
        {/* Icon */}
        <div className="flex justify-center pt-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center text-3xl">
            🔒
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            {featureLabels[feature] || feature} is Premium
          </h2>

          <p className="text-slate-600 mb-4">
            {reason ||
              `This feature is only available in our ${tierUpgrades[currentTier]} plan and above.`}
          </p>

          <div className="mb-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-900">
              <strong>Your current plan:</strong> {currentTier}
            </p>
            <p className="text-sm text-blue-800 mt-1">
              <strong>Upgrade to:</strong> {tierUpgrades[currentTier]}
            </p>
          </div>

          {/* Features included */}
          <div className="mb-6 text-left">
            <p className="text-xs font-semibold text-slate-600 mb-2">Unlocked with upgrade:</p>
            <ul className="space-y-1 text-sm">
              {[
                "Team collaboration",
                "Unlimited projects",
                "Version history",
                "Priority support",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-slate-700">
                  <span className="text-green-600">✓</span> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
          <button
            onClick={() => window.history.back()}
            className="flex-1 py-2 px-4 text-slate-700 font-medium bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={handleUpgrade}
            disabled={isLoading}
            className="flex-1 py-2 px-4 text-white font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors"
          >
            {isLoading ? "Loading..." : "Upgrade Now"}
          </button>
        </div>
      </div>
    </Container>
  );
};

export default Paywall;
