import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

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

function toResponse(item: Record<string, unknown>) {
  return {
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
  };
}

async function getRequestById(id: string) {
  if (!ObjectId.isValid(id)) return null;
  return db.collection("donationRequests").findOne({ _id: new ObjectId(id) });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const item = await getRequestById(id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (user.role === "donor" && item.requesterId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ request: toResponse(item as Record<string, unknown>) });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const item = await getRequestById(id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const isOwner = item.requesterId === user.id;
  const isAdmin = user.role === "admin";
  const isVolunteer = user.role === "volunteer";

  if (!isAdmin && !isVolunteer && !(user.role === "donor" && isOwner)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updates: Record<string, unknown> = {};

  if (body.status !== undefined) {
    const nextStatus = normalizeStatus(body.status);
    if (!nextStatus) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

    if (isAdmin || isVolunteer) {
      updates.status = nextStatus;
    } else if (user.role === "donor" && isOwner) {
      const current = String(item.status);
      if (current !== "inprogress") {
        return NextResponse.json({ error: "Only in-progress requests can be marked done or canceled by donors" }, { status: 403 });
      }
      if (nextStatus !== "done" && nextStatus !== "canceled") {
        return NextResponse.json({ error: "Donors can only set status to done or canceled" }, { status: 403 });
      }
      updates.status = nextStatus;
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const editableFields = [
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

  const hasFieldUpdates = editableFields.some((f) => body[f] !== undefined);
  if (hasFieldUpdates) {
    if (isVolunteer) {
      return NextResponse.json({ error: "Volunteers cannot edit request details" }, { status: 403 });
    }
    if (!isAdmin && !(user.role === "donor" && isOwner)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (user.role === "donor" && isOwner && String(item.status) !== "pending" && !isAdmin) {
      return NextResponse.json({ error: "Only pending requests can be edited" }, { status: 403 });
    }

    for (const field of editableFields) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== "string" || !String(body[field]).trim()) {
          return NextResponse.json({ error: `${field} must be a non-empty string` }, { status: 400 });
        }
        updates[field] = String(body[field]).trim();
      }
    }
    if (typeof updates.bloodGroup === "string") {
      const bg = updates.bloodGroup.toUpperCase();
      if (!isValidBloodGroup(bg)) {
        return NextResponse.json({ error: "Invalid blood group" }, { status: 400 });
      }
      updates.bloodGroup = bg;
    }
  }

  if ((isAdmin || isVolunteer) && (body.donorName !== undefined || body.donorEmail !== undefined)) {
    if (body.donorName !== undefined) updates.donorName = body.donorName ? String(body.donorName).trim() : null;
    if (body.donorEmail !== undefined) updates.donorEmail = body.donorEmail ? String(body.donorEmail).trim() : null;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid updates provided" }, { status: 400 });
  }

  updates.updatedAt = new Date();

  await db.collection("donationRequests").updateOne(
    { _id: new ObjectId(id) },
    { $set: updates },
  );

  const updated = await getRequestById(id);
  return NextResponse.json({ request: toResponse(updated as Record<string, unknown>) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const item = await getRequestById(id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = item.requesterId === user.id;
  const isAdmin = user.role === "admin";

  if (!isAdmin && !(user.role === "donor" && isOwner)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.collection("donationRequests").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ success: true });
}
