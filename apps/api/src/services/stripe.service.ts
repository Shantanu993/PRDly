/**
 * Stripe Subscription Service
 * Handles all Stripe API interactions for payments and subscriptions
 */

import Stripe from "stripe";
import { PrismaClient } from "@prisma/client";
import { STRIPE_PRODUCTS, TIER_LIMITS } from "../config/stripe.config";
import { TierLimitsUtil } from "../utils/tier-limits.util";
import { UserTier } from "@prisma/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-06-20",
});

const prisma = new PrismaClient();

export class StripeService {
  /**
   * Create Stripe customer for new user
   */
  async createCustomer(email: string, name?: string): Promise<string> {
    const customer = await stripe.customers.create({
      email,
      name: name || email,
      metadata: {
        createdAt: new Date().toISOString(),
      },
    });

    return customer.id;
  }

  /**
   * Get Stripe customer
   */
  async getCustomer(customerId: string): Promise<Stripe.Customer | null> {
    try {
      return await stripe.customers.retrieve(customerId);
    } catch (error) {
      console.error("Failed to retrieve customer:", error);
      return null;
    }
  }

  /**
   * Create checkout session for subscription
   */
  async createCheckoutSession(userId: string, tier: string, returnUrl: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const product = STRIPE_PRODUCTS[tier as keyof typeof STRIPE_PRODUCTS];
    if (!product || !product.stripePriceId) {
      throw new Error("Invalid tier or price not configured");
    }

    // Use existing customer or create new one
    let stripeCustomerId = user.subscription?.stripeCustomerId;
    if (!stripeCustomerId) {
      stripeCustomerId = await this.createCustomer(user.email, user.name || undefined);
      // Update subscription record
      if (user.subscription) {
        await prisma.subscription.update({
          where: { userId },
          data: { stripeCustomerId },
        });
      } else {
        await prisma.subscription.create({
          data: {
            userId,
            stripeCustomerId,
          },
        });
      }
    }

    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: product.stripePriceId,
          quantity: 1,
        },
      ],
      success_url: `${returnUrl}?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${returnUrl}?cancelled=true`,
      metadata: {
        userId,
        tier,
      },
    });

    if (!session.url) {
      throw new Error("Failed to create checkout session");
    }

    return session.url;
  }

  /**
   * Create billing portal session for subscription management
   */
  async createBillingPortalSession(userId: string, returnUrl: string): Promise<string> {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription?.stripeCustomerId) {
      throw new Error("No subscription found for user");
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: returnUrl,
    });

    return session.url;
  }

  /**
   * Retrieve subscription details
   */
  async getSubscription(subscriptionId: string): Promise<Stripe.Subscription | null> {
    try {
      return await stripe.subscriptions.retrieve(subscriptionId);
    } catch (error) {
      console.error("Failed to retrieve subscription:", error);
      return null;
    }
  }

  /**
   * Cancel subscription at end of billing period
   */
  async cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    return stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
  }

  /**
   * Reactivate subscription
   */
  async reactivateSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    return stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: false,
    });
  }

  /**
   * Handle checkout.session.completed webhook
   */
  async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    const customerId = session.customer as string;
    const userId = session.metadata?.userId;
    const tier = session.metadata?.tier;

    if (!userId || !tier) {
      throw new Error("Missing userId or tier in session metadata");
    }

    // Get subscription details
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 1,
    });

    const subscription = subscriptions.data[0];
    if (!subscription) {
      throw new Error("No subscription found");
    }

    // Update user and subscription records
    await prisma.user.update({
      where: { id: userId },
      data: { tier: tier as any },
    });

    await prisma.subscription.update({
      where: { userId },
      data: {
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscription.id,
        stripePriceId: subscription.items.data[0]?.price.id,
        status: "active",
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
    });

    // Update usage quota
    const projectLimit = TierLimitsUtil.getProjectLimit(tier as UserTier);
    if (projectLimit !== undefined) {
      await prisma.usageQuota.upsert({
        where: { userId },
        create: {
          userId,
          projectsUsed: 0,
          projectsLimit: projectLimit,
        },
        update: {
          projectsLimit: projectLimit,
        },
      });
    }
  }

  /**
   * Handle customer.subscription.updated webhook
   */
  async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    const customerId = subscription.customer as string;

    // Find user by stripe customer ID
    const dbSubscription = await prisma.subscription.findUnique({
      where: { stripeCustomerId: customerId },
    });

    if (!dbSubscription) {
      throw new Error("Subscription not found in database");
    }

    // Update subscription status
    const status = subscription.status === "active" ? "active" : "inactive";

    await prisma.subscription.update({
      where: { userId: dbSubscription.userId },
      data: {
        status,
        stripeSubscriptionId: subscription.id,
        stripePriceId: subscription.items.data[0]?.price.id,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
    });
  }

  /**
   * Handle customer.subscription.deleted webhook
   */
  async handleSubscriptionDeleted(subscriptionId: string): Promise<void> {
    // Find user by subscription ID
    const dbSubscription = await prisma.subscription.findUnique({
      where: { stripeSubscriptionId: subscriptionId },
    });

    if (!dbSubscription) {
      return; // Subscription not found, skip
    }

    // Downgrade user to FREE tier
    await prisma.user.update({
      where: { id: dbSubscription.userId },
      data: { tier: "FREE" },
    });

    await prisma.subscription.update({
      where: { userId: dbSubscription.userId },
      data: {
        status: "inactive",
        stripeSubscriptionId: null,
        stripePriceId: null,
        cancelAtPeriodEnd: false,
      },
    });

    // Reset project quota to FREE tier limit
    await prisma.usageQuota.update({
      where: { userId: dbSubscription.userId },
      data: { projectsLimit: TierLimitsUtil.getProjectLimit(UserTier.FREE) },
    });
  }

  /**
   * Handle invoice.payment_failed webhook
   */
  async handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    const customerId = invoice.customer as string;

    const dbSubscription = await prisma.subscription.findUnique({
      where: { stripeCustomerId: customerId },
    });

    if (!dbSubscription) {
      return;
    }

    // Mark subscription as at risk
    await prisma.subscription.update({
      where: { userId: dbSubscription.userId },
      data: { status: "past_due" },
    });

    // TODO: Send email notification to user about failed payment
  }

  /**
   * Check if user has access to a feature
   */
  isFeatureEnabled(tier: string, feature: keyof typeof TIER_LIMITS.FREE): boolean {
    const limits = TIER_LIMITS[tier as keyof typeof TIER_LIMITS];
    if (!limits) {
      return false;
    }

    const value = limits[feature];
    if (value === null || value === undefined) {
      return false;
    }

    // For boolean features
    if (typeof value === "boolean") {
      return value;
    }

    // For numeric features (should never be 0)
    if (typeof value === "number") {
      return value > 0;
    }

    return false;
  }

  /**
   * Get user's subscription status
   */
  async getUserSubscriptionStatus(
    userId: string,
  ): Promise<{ tier: string; status: string; periodEnd?: Date; canceled?: boolean }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    return {
      tier: user.tier,
      status: user.subscription?.status || "inactive",
      periodEnd: user.subscription?.currentPeriodEnd || undefined,
      canceled: user.subscription?.cancelAtPeriodEnd || false,
    };
  }

  /**
   * Get user's quota status
   */
  async getUserQuotaStatus(userId: string): Promise<{
    tier: string;
    projectsUsed: number;
    projectsLimit: number;
    canCreateProject: boolean;
    projectsRemaining: number;
  }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { usageQuota: true },
    });

    if (!user || !user.usageQuota) {
      throw new Error("User or quota not found");
    }

    const canCreateProject = user.usageQuota.projectsUsed < user.usageQuota.projectsLimit;

    return {
      tier: user.tier,
      projectsUsed: user.usageQuota.projectsUsed,
      projectsLimit: user.usageQuota.projectsLimit,
      canCreateProject,
      projectsRemaining: user.usageQuota.projectsLimit - user.usageQuota.projectsUsed,
    };
  }

  /**
   * Increment project counter for user
   */
  async incrementProjectCount(userId: string): Promise<void> {
    const quota = await prisma.usageQuota.findUnique({
      where: { userId },
    });

    if (!quota) {
      throw new Error("Usage quota not found");
    }

    if (quota.projectsUsed >= quota.projectsLimit) {
      throw new Error(`Project limit reached (${quota.projectsLimit}). Upgrade to create more.`);
    }

    await prisma.usageQuota.update({
      where: { userId },
      data: { projectsUsed: quota.projectsUsed + 1 },
    });
  }

  /**
   * Decrement project counter
   */
  async decrementProjectCount(userId: string): Promise<void> {
    const quota = await prisma.usageQuota.findUnique({
      where: { userId },
    });

    if (!quota) {
      throw new Error("Usage quota not found");
    }

    if (quota.projectsUsed > 0) {
      await prisma.usageQuota.update({
        where: { userId },
        data: { projectsUsed: quota.projectsUsed - 1 },
      });
    }
  }
}

export default new StripeService();
