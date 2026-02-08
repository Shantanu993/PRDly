"use client";

/**
 * Upgrade Prompt Component
 * Inline upgrade suggestion for users hitting limits
 */

import React, { useState } from "react";
import { UserTier, UpgradePromptData } from "@ai-pm/shared";

interface UpgradePromptProps {
  data?: UpgradePromptData;
  tier?: UserTier;
  projectsUsed?: number;
  projectsLimit?: number;
  onUpgradeClick?: () => void;
  onDismiss?: () => void;
  isDismissable?: boolean;
}

const reasonMessages: Record<string, string> = {
  project_limit: "You've reached your project limit.",
  feature_not_available: "This feature is not available in your current plan.",
  token_limit: "You're running low on monthly tokens.",
};

const TIER_INFO: Record<string, { next: string; price: number; limit: number }> = {
  FREE: { next: "Starter", price: 29, limit: Infinity },
  STARTER: { next: "Professional", price: 99, limit: Infinity },
  PROFESSIONAL: { next: "Custom", price: 0, limit: Infinity },
};

export const UpgradePrompt: React.FC<UpgradePromptProps> = ({
  data,
  tier = "FREE",
  projectsUsed = 0,
  projectsLimit = 3,
  onUpgradeClick,
  onDismiss,
  isDismissable = true,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) {
    return null;
  }

  const info = TIER_INFO[tier];
  const message = data?.reason ? reasonMessages[data.reason] || data.reason : `You've used ${projectsUsed} of ${projectsLimit} projects`;
  const percentUsed = Math.round((projectsUsed / projectsLimit) * 100);
  const showProgress = !data && percentUsed >= 80;

  const handleUpgrade = () => {
    onUpgradeClick?.();
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  return (
    <div className="rounded-lg border-l-4 border-l-amber-500 bg-amber-50 p-4 mb-4">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 pt-0.5">
          <span className="text-xl">🚀</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-amber-900 mb-1">
            {info
              ? `Upgrade to ${info.next}`
              : "Upgrade Your Plan"}
          </h3>
          <p className="text-sm text-amber-800 mb-3">{message}</p>

          {/* Progress bar if showing usage */}
          {showProgress && (
            <div className="mb-3">
              <div className="w-full bg-amber-200 rounded-full h-2">
                <div
                  className="bg-amber-600 h-2 rounded-full"
                  style={{ width: `${Math.min(percentUsed, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-amber-700 mt-1">
                {projectsUsed} of {projectsLimit} projects used
              </p>
            </div>
          )}

          {/* Price and features */}
          {info && (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-sm">
                <span className="font-bold text-amber-900">
                  ${info.price}/month
                </span>
                <span className="text-amber-600 ml-1">billed monthly</span>
              </div>

              <div className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded font-medium">
                {info.limit === Infinity ? "Unlimited projects" : `Up to ${info.limit} projects`}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex gap-2">
          <button
            onClick={handleUpgrade}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded transition-colors"
          >
            Upgrade
          </button>

          {isDismissable && (
            <button
              onClick={handleDismiss}
              className="px-3 py-1 text-amber-700 hover:bg-amber-100 text-sm font-medium rounded transition-colors"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UpgradePrompt;

  if (!info) return null;

  return (
    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-6 mb-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900">Upgrade to {info.next}</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            You&apos;re using {projectsUsed} of {projectsLimit} projects on the {tier} plan. Upgrade to create
            up to {info.limit} projects and unlock more features!
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/pricing"
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition"
            >
              Upgrade for ${info.price}/mo
            </Link>
            <Link href="/pricing" className="text-sm text-purple-600 hover:text-purple-700 font-medium">
              View all plans →
            </Link>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition ml-4"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
