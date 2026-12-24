import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <Card className="w-full max-w-lg border-gray-200/80 shadow-sm">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
          <p className="mt-4 text-sm text-gray-500">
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
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <Card className="w-full max-w-lg border-gray-200/80 shadow-sm">
        <CardContent className="p-8 text-center">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
              paid
                ? "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100"
                : "bg-amber-50 text-amber-600 ring-1 ring-amber-100"
            }`}
          >
            {paid ? (
              <CheckCircle2 className="h-8 w-8" />
            ) : (
              <XCircle className="h-8 w-8" />
            )}
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            {paid ? "Payment Successful" : "Payment Not Confirmed"}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {paid
              ? "Thank you for supporting BloodLink. Your contribution has been received."
              : "We could not confirm this payment yet. If you were charged, it may take a moment to process."}
          </p>

          {payment && (
            <div className="mt-6 space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-left text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Amount</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(payment.amount, payment.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                <span className="text-gray-500">Status</span>
                <span
                  className={`font-semibold capitalize ${
                    payment.paymentStatus === "paid"
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                >
                  {payment.paymentStatus}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                <span className="text-gray-500">Reference</span>
                <span className="max-w-56 truncate font-mono text-xs text-gray-600">
                  {payment.stripeSessionId}
                </span>
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/dashboard/funding">
              <Button className="w-full bg-red-600 hover:bg-red-700 sm:w-auto">
                View Funding
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button
                variant="outline"
                className="w-full sm:w-auto"
              >
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
