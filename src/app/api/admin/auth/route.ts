import { NextResponse } from "next/server";
import {
  checkAdminRateLimit,
  clearAdminAttempts,
  clearAdminSessionCookie,
  getClientIp,
  isAdminKeyConfigured,
  recordFailedAdminAttempt,
  setAdminSessionCookie,
  verifyAdminKey,
  verifyAdminSession,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const adminKeyConfigured = isAdminKeyConfigured();
  const session = await verifyAdminSession();

  return NextResponse.json(
    {
      authenticated: Boolean(session),
      adminKeyConfigured,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: Request) {
  try {
    const ip = await getClientIp();
    const rateCheck = checkAdminRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed sign-in attempts. Try again in ${rateCheck.retryAfterSeconds} seconds.`,
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds ?? 900),
          },
        }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      key?: string;
      adminKey?: string;
    } | null;

    const inputKey =
      typeof body?.key === "string"
        ? body.key
        : typeof body?.adminKey === "string"
          ? body.adminKey
          : "";

    const result = verifyAdminKey(inputKey);
    if (!result.ok) {
      if (result.status === 503) {
        return NextResponse.json({ error: result.error }, { status: 503 });
      }
      const { remaining } = recordFailedAdminAttempt(ip);
      return NextResponse.json(
        {
          error: result.error,
          remainingAttempts: remaining,
        },
        { status: 401 }
      );
    }

    clearAdminAttempts(ip);

    const response = NextResponse.json(
      {
        authenticated: true,
        adminKeyConfigured: true,
      },
      { status: 200 }
    );
    setAdminSessionCookie(response);
    return response;
  } catch (error) {
    console.error("POST /api/admin/auth error:", error);
    return NextResponse.json(
      { error: "Failed to authenticate admin session." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json(
    { authenticated: false },
    { status: 200 }
  );
  clearAdminSessionCookie(response);
  return response;
}
