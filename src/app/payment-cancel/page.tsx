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
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <Card className="w-full max-w-lg border-gray-200/80 shadow-sm">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
          <p className="mt-4 text-sm text-gray-500">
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
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <Card className="w-full max-w-lg border-gray-200/80 shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
            <XCircle className="h-8 w-8" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Payment Canceled
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your checkout was canceled and no payment was taken. You can try
            again any time from the funding or payments page.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/dashboard/funding">
              <Button className="w-full bg-red-600 hover:bg-red-700 sm:w-auto">
                Try Again
              </Button>
            </Link>
            <Link href="/dashboard">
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
