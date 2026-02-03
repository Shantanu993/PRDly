/**
 * Webhook Controller
 * Handles Stripe webhook events securely
 */

import { Request, Response } from "express";
import Stripe from "stripe";
import stripeService from "../services/stripe.service";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-06-20",
});

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";

export class WebhookController {
  /**
   * Handle Stripe webhooks
   * Verifies signature and routes to appropriate handler
   */
  async handleWebhook(req: Request, res: Response): Promise<void> {
    try {
      // Get signature from header
      const signature = req.headers["stripe-signature"];
      if (!signature) {
        res.status(400).json({ error: "Missing signature" });
        return;
      }

      // Verify webhook
      let event: Stripe.Event;
      try {
        event = stripe.webhooks.constructEvent(
          req.body as string | Buffer,
          signature as string,
          WEBHOOK_SECRET,
        );
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("Webhook signature verification failed:", message);
        res.status(400).json({ error: "Invalid signature" });
        return;
      }

      // Route to appropriate handler
      switch (event.type) {
        case "checkout.session.completed":
          await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
          break;

        case "customer.subscription.updated":
          await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
          break;

        case "customer.subscription.deleted":
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;

        case "invoice.payment_failed":
          await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
          break;

        case "invoice.payment_succeeded":
          await this.handlePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      // Return success
      res.status(200).json({ received: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Webhook processing failed";
      console.error("Webhook error:", message);
      res.status(500).json({ error: message });
    }
  }

  /**
   * Handle checkout session completed
   */
  private async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    console.log("Checkout completed:", { sessionId: session.id });
    try {
      await stripeService.handleCheckoutCompleted(session);
      console.log("Checkout completed processed successfully");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("Error processing checkout completed:", message);
      // Don't throw - webhook should succeed for idempotency
    }
  }

  /**
   * Handle subscription updated
   */
  private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    console.log("Subscription updated:", { subscriptionId: subscription.id });
    try {
      await stripeService.handleSubscriptionUpdated(subscription);
      console.log("Subscription updated processed successfully");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("Error processing subscription updated:", message);
    }
  }

  /**
   * Handle subscription deleted
   */
  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    console.log("Subscription deleted:", { subscriptionId: subscription.id });
    try {
      await stripeService.handleSubscriptionDeleted(subscription.id);
      console.log("Subscription deleted processed successfully");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("Error processing subscription deleted:", message);
    }
  }

  /**
   * Handle payment failed
   */
  private async handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    console.log("Payment failed:", { invoiceId: invoice.id });
    try {
      await stripeService.handlePaymentFailed(invoice);
      console.log("Payment failed processed successfully");
      // TODO: Send email to user
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("Error processing payment failed:", message);
    }
  }

  /**
   * Handle payment succeeded
   */
  private async handlePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    console.log("Payment succeeded:", { invoiceId: invoice.id });
    // Update subscription status if needed
    if (invoice.subscription) {
      const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
      await stripeService.handleSubscriptionUpdated(subscription);
    }
    // TODO: Send invoice email to user
  }
}

export default new WebhookController();
