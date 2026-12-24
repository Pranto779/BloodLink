import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/lib/mongodb";
import { fulfillPayment, getStripe, mapPayment } from "@/lib/stripe";
import type { PaymentRecord } from "@/types/payment";

export const instant = false;

export const metadata = {
  title: "Payment Status | BloodLink",
};

function formatCurrency(amount: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <Suspense fallback={<PaymentStatusFallback />}>
      <PaymentSuccessContent searchParams={searchParams} />
    </Suspense>
  );
}

function PaymentStatusFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-lg border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_24px_60px_-42px_rgba(127,29,29,0.35)]">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Verifying your payment...
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

async function PaymentSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  await io();

  const { session_id } = await searchParams;
  let payment: PaymentRecord | null = null;
  let paid = false;

  if (session_id) {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(session_id);

      if (session.payment_status === "paid") {
        paid = true;
        const paymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null;

        const fulfilled = await fulfillPayment(session_id, paymentIntentId);

        if (fulfilled) {
          payment = mapPayment(fulfilled);
        }
      }
    } catch (error) {
      console.error("Payment success verification error:", error);
    }
  }

  if (!payment && session_id) {
    const doc = await db
      .collection("payments")
      .findOne({ stripeSessionId: session_id });

    if (doc) {
      payment = mapPayment(doc);
      if (payment.paymentStatus === "paid") paid = true;
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-red-200/30 blur-3xl dark:bg-red-900/15" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-red-100/40 blur-3xl dark:bg-red-950/20" />
      <Card className="relative w-full max-w-lg border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_28px_65px_-42px_rgba(127,29,29,0.4)]">
        <CardContent className="p-6 text-center sm:p-9">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ring-1 ring-inset ${
              paid
                ? "bg-emerald-50 text-[#16A34A] ring-emerald-200/70 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900/50"
                : "bg-amber-50 text-amber-600 ring-amber-200/70 dark:bg-amber-950/25 dark:text-amber-300 dark:ring-amber-900/50"
            }`}
          >
            {paid ? (
              <CheckCircle2 className="h-8 w-8" />
            ) : (
              <XCircle className="h-8 w-8" />
            )}
          </div>

          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            BloodLink Funding
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {paid ? "Payment Successful" : "Payment Not Confirmed"}
          </h1>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            {paid
              ? "Thank you for supporting BloodLink. Your contribution has been received."
              : "We could not confirm this payment yet. If you were charged, it may take a moment to process."}
          </p>

          {payment && (
            <div className="mt-6 space-y-3 rounded-2xl border border-border/90 bg-muted/40 p-4 text-left text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-bold text-zinc-900 dark:text-white">
                  {formatCurrency(payment.amount, payment.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border/80 pt-3">
                <span className="text-muted-foreground">Status</span>
                <span
                  className={`font-bold capitalize ${
                    payment.paymentStatus === "paid"
                      ? "text-[#16A34A] dark:text-emerald-300"
                      : "text-amber-600 dark:text-amber-300"
                  }`}
                >
                  {payment.paymentStatus}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border/80 pt-3">
                <span className="text-muted-foreground">Reference</span>
                <span className="max-w-56 truncate font-mono text-xs text-zinc-600 dark:text-zinc-300">
                  {payment.stripeSessionId}
                </span>
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/funding"
              className={buttonVariants({ className: "w-full sm:w-auto" })}
            >
              View Funding
            </Link>

            <Link
              href="/dashboard"
              className={buttonVariants({
                variant: "outline",
                className: "w-full sm:w-auto",
              })}
            >
              Back to Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
