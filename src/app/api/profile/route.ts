import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function userIdFilter(id: string) {
  if (ObjectId.isValid(id)) {
    return { $or: [{ _id: new ObjectId(id) }, { id }] };
  }
  return { $or: [{ _id: id }, { id }] };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const updates: Record<string, unknown> = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (name.length < 2) return NextResponse.json({ error: "Name is too short" }, { status: 400 });
    updates.name = name;
  }

  if (body.bloodGroup !== undefined) {
    const bg = String(body.bloodGroup).trim().toUpperCase();
    if (!BLOOD_GROUPS.includes(bg)) return NextResponse.json({ error: "Invalid blood group" }, { status: 400 });
    updates.bloodGroup = bg;
  }

  if (body.district !== undefined) {
    const district = String(body.district).trim();
    if (!district) return NextResponse.json({ error: "District is required" }, { status: 400 });
    updates.district = district;
  }

  if (body.upazila !== undefined) {
    const upazila = String(body.upazila).trim();
    if (!upazila) return NextResponse.json({ error: "Upazila is required" }, { status: 400 });
    updates.upazila = upazila;
  }

  // Optional: allow avatar URL update? No, spec doesn't ask. Keep safe.

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid updates provided" }, { status: 400 });
  }

  updates.updatedAt = new Date();

  const filter = userIdFilter(user.id);
  await db.collection("user").updateOne(filter as any, { $set: updates });

  const updated = await getCurrentUser();
  return NextResponse.json({ user: updated });
}
