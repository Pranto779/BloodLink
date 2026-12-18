import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const role = searchParams.get("role");

  const filter: Record<string, unknown> = {};
  if (status === "active" || status === "blocked") filter.status = status;
  if (role === "donor" || role === "volunteer" || role === "admin") filter.role = role;

  const users = await db
    .collection("user")
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();

  return NextResponse.json({
    users: users.map((u) => ({
      id: String(u._id),
      name: u.name ?? "",
      email: u.email ?? "",
      image: u.image ?? null,
      role: u.role ?? "donor",
      status: u.status ?? "active",
      bloodGroup: u.bloodGroup ?? null,
      district: u.district ?? null,
      upazila: u.upazila ?? null,
      createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : (u.createdAt ?? null),
    })),
  });
}
