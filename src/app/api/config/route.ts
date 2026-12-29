import { NextResponse } from "next/server";
import { getSiteConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const config = await getSiteConfig();
    return NextResponse.json(config, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/config error:", error);
    return NextResponse.json(
      { error: "Failed to load site configuration." },
      { status: 500 }
    );
  }
}
