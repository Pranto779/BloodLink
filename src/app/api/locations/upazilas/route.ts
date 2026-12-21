import { NextResponse } from "next/server";
import { upazilas } from "@/lib/bd-locations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const districtId = searchParams.get("districtId") ?? searchParams.get("district_id");

  const items = districtId
    ? upazilas.filter((item) => item.district_id === districtId)
    : upazilas;

  const sorted = items.slice().sort((a, b) => a.name.localeCompare(b.name));

  return NextResponse.json(
    { upazilas: sorted, count: sorted.length },
    {
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    }
  );
}
