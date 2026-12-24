import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const filter =
    user.role === "admin"
      ? {}
      : { $or: [{ donorId: user.id }, { donorEmail: user.email }] };

  const items = await db
    .collection("fundings")
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  const total = items
    .filter((item) => String(item.paymentStatus ?? "paid").toLowerCase() === "paid")
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return NextResponse.json(
    {
      total,
      fundings: items.map((item) => ({
        _id: String(item._id),
        donorName: item.donorName ?? "",
        donorEmail: item.donorEmail ?? "",
        amount: Number(item.amount) || 0,
        currency: item.currency ?? "BDT",
        paymentStatus: item.paymentStatus ?? "paid",
        createdAt:
          item.createdAt instanceof Date
            ? item.createdAt.toISOString()
            : (item.createdAt ?? null),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.status === "blocked") {
    return NextResponse.json({ error: "Blocked users cannot make payments" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "A valid amount is required" }, { status: 400 });
  }
  if (amount > 1000000) {
    return NextResponse.json({ error: "Amount is too large" }, { status: 400 });
  }

  const now = new Date();
  const doc = {
    donorName: user.name,
    donorEmail: user.email,
    donorId: user.id,
    amount,
    currency: "BDT",
    paymentStatus: "paid" as const,
    createdAt: now,
  };

  const result = await db.collection("fundings").insertOne(doc);

  return NextResponse.json({
    funding: {
      _id: String(result.insertedId),
      donorName: doc.donorName,
      donorEmail: doc.donorEmail,
      amount: doc.amount,
      currency: doc.currency,
      paymentStatus: doc.paymentStatus,
      createdAt: now.toISOString(),
    },
  }, { status: 201 });
}
