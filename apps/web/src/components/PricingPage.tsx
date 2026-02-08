"use client";

/**
 * Pricing Page Component
 * Display subscription tier options with checkout
 */

import React, { useEffect, useState } from "react";
import { UserTier } from "@ai-pm/shared";
import { useAuth } from "@/contexts/AuthContext";
import useSubscriptionStore from "@/store/subscription.store";

interface PricingPageProps {
  currentTier?: UserTier;
  onUpgrade?: (tier: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ currentTier = "FREE", onUpgrade }) => {
  const { accessToken } = useAuth();
  const { pricing, fetchPricing, createCheckoutSession, isLoading } = useSubscriptionStore();
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  useEffect(() => {
    fetchPricing();
  }, [fetchPricing]);

  const handleUpgradeClick = async (tier: string) => {
    setSelectedTier(tier);
    if (onUpgrade) {
      onUpgrade(tier);
      return;
    }

    if (!accessToken) {
      return;
    }

    try {
      const checkoutUrl = await createCheckoutSession(accessToken, tier, window.location.href);
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error("Failed to start checkout:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-slate-600">Loading pricing...</p>
        </div>
      </div>
    );
  }

  const tiers = pricing.sort((a, b) => {
    const order = { FREE: 0, STARTER: 1, PROFESSIONAL: 2, ENTERPRISE: 3 };
    return (order[a.tier as UserTier] || 4) - (order[b.tier as UserTier] || 4);
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Simple, Transparent Pricing</h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Choose the plan that fits your needs. Upgrade or downgrade anytime.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiers.map((tier) => (
            <div
              key={tier.tier}
              className={`rounded-lg border-2 transition-all ${
                currentTier === tier.tier
                  ? "border-blue-600 bg-blue-50 shadow-lg"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              {/* Card header */}
              <div className="p-6 border-b border-slate-200">
                {currentTier === tier.tier && (
                  <span className="inline-block px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full mb-2">
                    Current Plan
                  </span>
                )}
                <h3 className="text-lg font-bold text-slate-900 mb-1">{tier.name}</h3>
                <p className="text-xs text-slate-600 mb-4">{tier.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">
                    {tier.price ? `$${tier.price}` : "Custom"}
                  </span>
                  {tier.price !== null && <span className="text-slate-600">/month</span>}
                </div>
              </div>

              {/* Features list */}
              <div className="p-6">
                <ul className="space-y-3 mb-6">
                  {[
                    {
                      label: "Projects",
                      value:
                        tier.limits?.projects === null
                          ? "Unlimited"
                          : `${tier.limits?.projects || 0}`,
                    },
                    {
                      label: "Tokens/Month",
                      value:
                        tier.limits?.tokensPerMonth === null
                          ? "Unlimited"
                          : `${(tier.limits?.tokensPerMonth || 0) / 1000}k`,
                    },
                    {
                      label: "Version History",
                      value: tier.features?.versionHistory ? "✓" : "✗",
                    },
                    {
                      label: "Team Collab",
                      value: tier.features?.teamCollaboration ? "✓" : "✗",
                    },
                    {
                      label: "Priority Support",
                      value: tier.features?.prioritySupport ? "✓" : "✗",
                    },
                  ].map((feature) => (
                    <li key={feature.label} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700">{feature.label}</span>
                      <span
                        className={`font-semibold ${
                          feature.value === "✓"
                            ? "text-green-600"
                            : feature.value === "✗"
                              ? "text-slate-400"
                              : "text-slate-900"
                        }`}
                      >
                        {feature.value}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                {currentTier === tier.tier ? (
                  <button
                    disabled
                    className="w-full py-2 px-4 bg-slate-200 text-slate-600 rounded-lg font-semibold cursor-not-allowed"
                  >
                    Current Plan
                  </button>
                ) : tier.tier === "FREE" ? (
                  <button
                    disabled
                    className="w-full py-2 px-4 bg-slate-100 text-slate-600 rounded-lg font-semibold cursor-not-allowed"
                  >
                    You're Already Free
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpgradeClick(tier.tier)}
                    disabled={selectedTier === tier.tier}
                    className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-semibold transition-colors"
                  >
                    {selectedTier === tier.tier ? "Processing..." : "Upgrade"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              {
                q: "Can I change plans anytime?",
                a: "Yes! Upgrade or downgrade your plan at any time. Changes take effect the next billing cycle.",
              },
              {
                q: "Do you offer a free trial?",
                a: "Our Free tier is essentially a free trial with a 3-project limit. No credit card required.",
              },
              {
                q: "What happens if I exceed my quota?",
                a: "We'll notify you when you're approaching your limit. You can then upgrade to continue.",
              },
              {
                q: "Do you offer annual billing?",
                a: "Yes! Contact our sales team for annual pricing and custom enterprise packages.",
              },
            ].map((faq) => (
              <div key={faq.q} className="p-4 bg-white rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-2">{faq.q}</h3>
                <p className="text-slate-600 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
