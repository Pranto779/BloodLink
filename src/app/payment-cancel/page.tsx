import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/lib/mongodb";

export const instant = false;

export const metadata = {
  title: "Payment Canceled | BloodLink",
};

export default function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <Suspense fallback={<PaymentCancelFallback />}>
      <PaymentCancelContent searchParams={searchParams} />
    </Suspense>
  );
}

function PaymentCancelFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-lg border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_24px_60px_-42px_rgba(127,29,29,0.35)]">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Updating your payment status...
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

async function PaymentCancelContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  await io();

  const { session_id } = await searchParams;

  if (session_id) {
    try {
      await db.collection("payments").updateOne(
        { stripeSessionId: session_id, paymentStatus: "pending" },
        {
          $set: {
            paymentStatus: "canceled",
            updatedAt: new Date(),
          },
        }
      );
    } catch (error) {
      console.error("Payment cancel update error:", error);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-red-200/30 blur-3xl dark:bg-red-900/15" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-red-100/40 blur-3xl dark:bg-red-950/20" />
      <Card className="relative w-full max-w-lg border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_28px_65px_-42px_rgba(127,29,29,0.4)]">
        <CardContent className="p-6 text-center sm:p-9">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70 ring-inset dark:bg-amber-950/25 dark:text-amber-300 dark:ring-amber-900/50">
            <XCircle className="h-8 w-8" />
          </div>

          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            BloodLink Funding
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Payment Canceled
          </h1>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Your checkout was canceled and no payment was taken. You can try
            again any time from the funding page.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/dashboard/funding" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto">
                Try Again
              </Button>
            </Link>
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
