import { connection, NextResponse } from "next/server";
import { db } from "@/lib/mongodb";

const BLOOD_GROUPS = new Set([
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
]);

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function exactMatch(value: string) {
  return new RegExp(`^${escapeRegex(value)}$`, "i");
}

export async function GET(request: Request) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);

    const query = (searchParams.get("query") || "").trim().slice(0, 80);
    const bloodGroup = (searchParams.get("bloodGroup") || "")
      .trim()
      .toUpperCase();
    const district = (searchParams.get("district") || "").trim().slice(0, 80);
    const upazila = (searchParams.get("upazila") || "").trim().slice(0, 80);

    if (bloodGroup && !BLOOD_GROUPS.has(bloodGroup)) {
      return NextResponse.json({ donors: [], total: 0 });
    }

    const filter: Record<string, unknown> = {
      status: { $ne: "blocked" },
      bloodGroup: { $exists: true, $nin: ["", null] },
      $or: [
        { role: "donor" },
        { role: { $exists: false } },
        { role: "" },
        { role: null },
      ],
    };

    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (district) filter.district = exactMatch(district);
    if (upazila) filter.upazila = exactMatch(upazila);
    if (query) filter.name = new RegExp(escapeRegex(query), "i");

    const donors = await db
      .collection("user")
      .find(filter)
      .sort({ createdAt: -1, name: 1 })
      .limit(200)
      .toArray();

    return NextResponse.json({
      donors: donors.map((donor) => ({
        id: String(donor._id),
        name: donor.name ?? "Anonymous Donor",
        image: donor.image ?? null,
        bloodGroup: donor.bloodGroup ?? "",
        district: donor.district ?? "",
        upazila: donor.upazila ?? "",
        createdAt:
          donor.createdAt instanceof Date
            ? donor.createdAt.toISOString()
            : (donor.createdAt ?? null),
      })),
      total: donors.length,
    });
  } catch (error) {
    console.error("Search donors error:", error);

    return NextResponse.json(
      { error: "Failed to search donors" },
      { status: 500 }
    );
  }
}
