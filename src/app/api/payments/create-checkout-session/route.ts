import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";
import {
  BDT_PER_USD,
  MIN_CONTRIBUTION_BDT,
  bdtToUsdCents,
  getStripe,
} from "@/lib/stripe";

function getAppOrigin(request: Request): string {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (host) {
    const isLocalHost =
      /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
    const proto = forwardedProto || (isLocalHost ? "http" : "https");
    return `${proto}://${host}`;
  }

  const configured = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    ""
  )
    .split("#")[0]
    .trim()
    .replace(/\/$/, "");

  return configured || new URL(request.url).origin;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.status === "blocked") {
    return NextResponse.json(
      { error: "Blocked users cannot make payments" },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | Record<string, unknown>
    | null;

  if (!body) {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const amount = Number(body.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json(
      { error: "A valid amount is required" },
      { status: 400 }
    );
  }

  if (amount > 1_000_000) {
    return NextResponse.json(
      { error: "Amount is too large" },
      { status: 400 }
    );
  }

  if (amount < MIN_CONTRIBUTION_BDT) {
    return NextResponse.json(
      { error: `Minimum contribution is ${MIN_CONTRIBUTION_BDT} BDT` },
      { status: 400 }
    );
  }

  const amountBdt = Math.round(amount);
  const amountUsdCents = bdtToUsdCents(amountBdt);

  try {
    const stripe = getStripe();

    const origin = getAppOrigin(request);

    const metadata = {
      donorId: user.id,
      donorName: user.name,
      donorEmail: user.email,
      amountBdt: String(amountBdt),
      currency: "BDT",
    };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: amountUsdCents,
            product_data: {
              name: "BloodLink Funding Contribution",
              description: `Contribution of ${amountBdt} BDT`,
            },
          },
          quantity: 1,
        },
      ],
      metadata,
      payment_intent_data: { metadata },
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment-cancel?session_id={CHECKOUT_SESSION_ID}`,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Failed to create checkout session" },
        { status: 500 }
      );
    }

    const now = new Date();

    await db.collection("payments").insertOne({
      donorId: user.id,
      donorName: user.name,
      donorEmail: user.email,
      amount: amountBdt,
      currency: "BDT",
      paymentStatus: "pending",
      stripeSessionId: session.id,
      stripeAmountUsdCents: amountUsdCents,
      stripeCurrency: "usd",
      exchangeRate: BDT_PER_USD,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { url: session.url, sessionId: session.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Stripe checkout session error:", error);

    return NextResponse.json(
      { error: "Failed to create checkout session. Please try again." },
      { status: 500 }
    );
  }
}
