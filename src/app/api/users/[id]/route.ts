import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

function userIdFilter(id: string) {
  if (ObjectId.isValid(id)) {
    return { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
  }
  return { _id: id };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (current.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const updates: Record<string, unknown> = {};

  if (body.role !== undefined) {
    const role = String(body.role).toLowerCase();
    if (!["donor", "volunteer", "admin"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    if (id === current.id) {
      return NextResponse.json({ error: "You cannot change your own role" }, { status: 400 });
    }
    updates.role = role;
  }

  if (body.status !== undefined) {
    const status = String(body.status).toLowerCase();
    if (!["active", "blocked"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    if (id === current.id && status === "blocked") {
      return NextResponse.json({ error: "You cannot block your own account" }, { status: 400 });
    }
    updates.status = status;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid updates provided" }, { status: 400 });
  }

  updates.updatedAt = new Date();

  const filter = userIdFilter(id);
  const existing = await db.collection("user").findOne(filter as any);
  if (!existing) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await db.collection("user").updateOne(filter as any, { $set: updates });
  const updated = await db.collection("user").findOne(filter as any);

  return NextResponse.json({
    user: {
      id: String(updated?._id ?? id),
      name: updated?.name ?? "",
      email: updated?.email ?? "",
      image: updated?.image ?? null,
      role: updated?.role ?? "donor",
      status: updated?.status ?? "active",
      bloodGroup: updated?.bloodGroup ?? null,
      district: updated?.district ?? null,
      upazila: updated?.upazila ?? null,
      createdAt: updated?.createdAt instanceof Date ? updated.createdAt.toISOString() : (updated?.createdAt ?? null),
    },
  });
}
