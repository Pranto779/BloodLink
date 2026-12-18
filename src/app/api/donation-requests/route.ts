import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

function normalizeStatus(value: unknown): DonationStatus | null {
  if (typeof value !== "string") return null;
  const v = value.toLowerCase().trim();
  if (v === "pending") return "pending";
  if (v === "inprogress" || v === "in-progress" || v === "in_progress") return "inprogress";
  if (v === "done" || v === "completed") return "done";
  if (v === "canceled" || v === "cancelled") return "canceled";
  return null;
}

function isValidBloodGroup(value: string) {
  return ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].includes(value);
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const mine = searchParams.get("mine");
  const limitParam = searchParams.get("limit");
  const limit = Math.min(Math.max(Number(limitParam) || 50, 1), 100);

  const filter: Record<string, unknown> = {};

  if (user.role === "donor" || mine === "true") {
    filter.requesterId = user.id;
  }

  if (status && status !== "all") {
    const normalized = normalizeStatus(status);
    if (normalized) filter.status = normalized;
  }

  const items = await db
    .collection("donationRequests")
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return NextResponse.json({
    requests: items.map((item) => ({
      _id: String(item._id),
      requesterName: item.requesterName ?? "",
      requesterEmail: item.requesterEmail ?? "",
      requesterId: item.requesterId ?? "",
      recipientName: item.recipientName ?? "",
      recipientDistrict: item.recipientDistrict ?? "",
      recipientUpazila: item.recipientUpazila ?? "",
      hospitalName: item.hospitalName ?? "",
      fullAddress: item.fullAddress ?? "",
      bloodGroup: item.bloodGroup ?? "",
      donationDate: item.donationDate ?? "",
      donationTime: item.donationTime ?? "",
      requestMessage: item.requestMessage ?? "",
      status: item.status ?? "pending",
      donorName: item.donorName ?? null,
      donorEmail: item.donorEmail ?? null,
      createdAt: item.createdAt instanceof Date ? item.createdAt.toISOString() : (item.createdAt ?? null),
      updatedAt: item.updatedAt instanceof Date ? item.updatedAt.toISOString() : (item.updatedAt ?? null),
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "donor") {
    return NextResponse.json({ error: "Only donors can create donation requests" }, { status: 403 });
  }
  if (user.status === "blocked") {
    return NextResponse.json({ error: "Blocked users cannot create donation requests" }, { status: 403 });
  }

  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const requiredFields = [
    "recipientName",
    "recipientDistrict",
    "recipientUpazila",
    "hospitalName",
    "fullAddress",
    "bloodGroup",
    "donationDate",
    "donationTime",
    "requestMessage",
  ] as const;

  for (const field of requiredFields) {
    const value = body[field];
    if (typeof value !== "string" || !value.trim()) {
      return NextResponse.json({ error: `${field} is required` }, { status: 400 });
    }
  }

  const bloodGroup = String(body.bloodGroup).trim().toUpperCase();
  if (!isValidBloodGroup(bloodGroup)) {
    return NextResponse.json({ error: "Invalid blood group" }, { status: 400 });
  }

  const now = new Date();
  const doc = {
    requesterName: user.name,
    requesterEmail: user.email,
    requesterId: user.id,
    recipientName: String(body.recipientName).trim(),
    recipientDistrict: String(body.recipientDistrict).trim(),
    recipientUpazila: String(body.recipientUpazila).trim(),
    hospitalName: String(body.hospitalName).trim(),
    fullAddress: String(body.fullAddress).trim(),
    bloodGroup,
    donationDate: String(body.donationDate).trim(),
    donationTime: String(body.donationTime).trim(),
    requestMessage: String(body.requestMessage).trim(),
    status: "pending" as DonationStatus,
    donorName: null,
    donorEmail: null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection("donationRequests").insertOne(doc);

  return NextResponse.json({
    request: {
      ...doc,
      _id: String(result.insertedId),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
  }, { status: 201 });
}
