import { NextResponse } from "next/server";
import { ObjectId, type Filter, type Document } from "mongodb";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function userIdFilter(id: string): Filter<Document> {
  if (ObjectId.isValid(id)) {
    return {
      $or: [{ _id: new ObjectId(id) }, { id }],
    };
  }

  return {
    $or: [{ _id: id as unknown as ObjectId }, { id }],
  };
}

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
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

  const updates: Record<string, unknown> = {};

  // Update name
  if (body.name !== undefined) {
    const name = String(body.name).trim();

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Name is too short" },
        { status: 400 }
      );
    }

    updates.name = name;
  }

  // Update blood group
  if (body.bloodGroup !== undefined) {
    const bg = String(body.bloodGroup).trim().toUpperCase();

    if (!BLOOD_GROUPS.includes(bg)) {
      return NextResponse.json(
        { error: "Invalid blood group" },
        { status: 400 }
      );
    }

    updates.bloodGroup = bg;
  }

  // Update district
  if (body.district !== undefined) {
    const district = String(body.district).trim();

    if (!district) {
      return NextResponse.json(
        { error: "District is required" },
        { status: 400 }
      );
    }

    updates.district = district;
  }

  // Update upazila
  if (body.upazila !== undefined) {
    const upazila = String(body.upazila).trim();

    if (!upazila) {
      return NextResponse.json(
        { error: "Upazila is required" },
        { status: 400 }
      );
    }

    updates.upazila = upazila;
  }

  // Update profile image (URL or uploaded data URL), or clear it with null
  if (body.image !== undefined) {
    if (body.image === null) {
      updates.image = null;
    } else {
      const image = String(body.image).trim();

      if (!image) {
        return NextResponse.json(
          { error: "Image URL is required" },
          { status: 400 }
        );
      }

      const isHttpUrl = /^https?:\/\/\S+$/i.test(image);
      const isImageDataUrl =
        /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(image);

      if (!isHttpUrl && !isImageDataUrl) {
        return NextResponse.json(
          { error: "Invalid image format" },
          { status: 400 }
        );
      }

      if (image.length > 2_500_000) {
        return NextResponse.json(
          { error: "Image is too large" },
          { status: 400 }
        );
      }

      updates.image = image;
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid updates provided" },
      { status: 400 }
    );
  }

  updates.updatedAt = new Date();

  const filter = userIdFilter(user.id);

  await db.collection("user").updateOne(
    filter,
    { $set: updates }
  );

  const updated = await getCurrentUser();

  return NextResponse.json({ user: updated });
}
