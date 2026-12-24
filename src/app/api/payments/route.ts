import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";
import { mapPayment } from "@/lib/stripe";

export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");

  const paymentsCollection = db.collection("payments");

  if (sessionId) {
    const payment = await paymentsCollection.findOne({
      stripeSessionId: sessionId,
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    if (payment.donorId !== user.id && user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ payment: mapPayment(payment) });
  }

  const filter = user.role === "admin" ? {} : { donorId: user.id };

  const docs = await paymentsCollection
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  const payments = docs.map((doc) => mapPayment(doc));

  const totalResult = await paymentsCollection
    .aggregate([
      { $match: { ...filter, paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ])
    .toArray();
  const total = Number(totalResult[0]?.total) || 0;

  return NextResponse.json(
    { payments, total },
    { headers: { "Cache-Control": "no-store" } },
  );
}
