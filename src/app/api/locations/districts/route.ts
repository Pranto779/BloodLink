import { NextResponse } from "next/server";
import { districts } from "@/lib/bd-locations";

export async function GET() {
  return NextResponse.json(
    { districts, count: districts.length },
    {
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    }
  );
}
