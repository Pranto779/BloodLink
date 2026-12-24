import Stripe from "stripe";
import { db } from "@/lib/mongodb";
import type { PaymentStatus } from "@/types/payment";

// Stripe does not support BDT, so contributions are charged in USD using this
// fixed conversion rate while the displayed/stored contribution stays in BDT.
export const BDT_PER_USD = 120;
export const MIN_CONTRIBUTION_BDT = 60;

export function bdtToUsdCents(amountBdt: number): number {
  return Math.round((amountBdt / BDT_PER_USD) * 100);
}

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  return new Stripe(secretKey);
}

function toIso(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return null;
}

export function mapPayment(doc: Record<string, unknown>) {
  return {
    _id: String(doc._id),
    donorId: String(doc.donorId ?? ""),
    donorName: String(doc.donorName ?? ""),
    donorEmail: String(doc.donorEmail ?? ""),
    amount: Number(doc.amount) || 0,
    currency: String(doc.currency ?? "BDT"),
    paymentStatus: (doc.paymentStatus ?? "pending") as PaymentStatus,
    stripeSessionId: String(doc.stripeSessionId ?? ""),
    paymentIntentId: doc.paymentIntentId ? String(doc.paymentIntentId) : null,
    createdAt: toIso(doc.createdAt) ?? "",
    updatedAt: toIso(doc.updatedAt),
  };
}

/**
 * Marks a pending payment as paid and records the matching funding entry.
 * Safe to call multiple times (webhook + success page).
 */
export async function fulfillPayment(
  stripeSessionId: string,
  paymentIntentId?: string | null
) {
  const payments = db.collection("payments");
  const existing = await payments.findOne({ stripeSessionId });

  if (!existing) return null;

  if (existing.paymentStatus !== "paid") {
    await payments.updateOne(
      { stripeSessionId },
      {
        $set: {
          paymentStatus: "paid",
          ...(paymentIntentId
            ? { paymentIntentId }
            : existing.paymentIntentId
              ? { paymentIntentId: existing.paymentIntentId }
              : {}),
          updatedAt: new Date(),
        },
      }
    );
  }

  const finalPayment = await payments.findOne({ stripeSessionId });

  if (finalPayment) {
    const now = new Date();

    await db.collection("fundings").updateOne(
      { stripeSessionId },
      {
        $setOnInsert: {
          donorName: finalPayment.donorName ?? "",
          donorEmail: finalPayment.donorEmail ?? "",
          donorId: finalPayment.donorId ?? "",
          amount: Number(finalPayment.amount) || 0,
          currency: finalPayment.currency ?? "BDT",
          paymentStatus: "paid",
          stripeSessionId,
          paymentId: finalPayment._id,
          createdAt: now,
        },
      },
      { upsert: true }
    );
  }

  return finalPayment;
}

export async function updatePaymentStatus(
  stripeSessionId: string,
  status: PaymentStatus
) {
  await db.collection("payments").updateOne(
    { stripeSessionId },
    { $set: { paymentStatus: status, updatedAt: new Date() } }
  );
}
