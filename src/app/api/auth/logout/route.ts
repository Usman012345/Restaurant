import { NextResponse } from "next/server";
import { clearUserCookieOnResponse } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json(
    { ok: true, authenticated: false },
    { status: 200 }
  );
  clearUserCookieOnResponse(response);
  return response;
}
