import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { STORE_RUNTIME_KEYS } from "@/config/site.config";
import { signToken, verifyToken } from "@/lib/session";

export const ADMIN_COOKIE_NAME = STORE_RUNTIME_KEYS.adminCookieName;
const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 10;

export interface AdminSessionPayload {
  role: "admin";
  iat: number;
}

export type VerifyAdminKeyResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

declare global {
  var __restaurantAdminRateLimit: Map<string, number[]> | undefined;
}

function getRateLimitMap(): Map<string, number[]> {
  if (!globalThis.__restaurantAdminRateLimit) {
    globalThis.__restaurantAdminRateLimit = new Map<string, number[]>();
  }
  return globalThis.__restaurantAdminRateLimit;
}

export function isAdminKeyConfigured(): boolean {
  const configured = process.env.ADMIN_KEY;
  return typeof configured === "string" && configured.length > 0;
}

export function verifyAdminKey(input: string): VerifyAdminKeyResult {
  const configured = process.env.ADMIN_KEY;
  if (!configured || configured.length === 0) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_KEY is not configured on the server.",
    };
  }

  if (typeof input !== "string" || input.length === 0) {
    return {
      ok: false,
      status: 401,
      error: "Invalid admin key.",
    };
  }

  const inputHash = crypto.createHash("sha256").update(input, "utf8").digest();
  const expectedHash = crypto
    .createHash("sha256")
    .update(configured, "utf8")
    .digest();

  const match = crypto.timingSafeEqual(inputHash, expectedHash);
  if (!match) {
    return {
      ok: false,
      status: 401,
      error: "Invalid admin key.",
    };
  }

  return { ok: true };
}

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = hdrs.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function pruneOldAttempts(attempts: number[], now: number): number[] {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  return attempts.filter((ts) => ts > cutoff);
}

export function checkAdminRateLimit(ip: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const map = getRateLimitMap();
  const recent = pruneOldAttempts(map.get(ip) ?? [], now);

  if (recent.length > 0) {
    map.set(ip, recent);
  } else {
    map.delete(ip);
  }

  if (recent.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_ATTEMPTS - recent.length,
  };
}

export function recordFailedAdminAttempt(ip: string): {
  remaining: number;
} {
  const now = Date.now();
  const map = getRateLimitMap();
  const recent = pruneOldAttempts(map.get(ip) ?? [], now);
  recent.push(now);
  map.set(ip, recent);
  return {
    remaining: Math.max(0, RATE_LIMIT_MAX_ATTEMPTS - recent.length),
  };
}

export function clearAdminAttempts(ip: string): void {
  getRateLimitMap().delete(ip);
}

export function setAdminSessionCookie(response: NextResponse): void {
  const payload: AdminSessionPayload = {
    role: "admin",
    iat: Date.now(),
  };
  const token = signToken(payload, ADMIN_SESSION_TTL_SECONDS);
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}

export async function verifyAdminSession(): Promise<AdminSessionPayload | null> {
  if (!isAdminKeyConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const decoded = verifyToken<AdminSessionPayload>(token);
  if (!decoded || decoded.role !== "admin") {
    return null;
  }
  return decoded;
}

export async function requireAdminSession(): Promise<NextResponse | null> {
  if (!isAdminKeyConfigured()) {
    return NextResponse.json(
      { error: "ADMIN_KEY is not configured on the server." },
      { status: 503 }
    );
  }

  const session = await verifyAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized. Valid admin session required." },
      { status: 401 }
    );
  }

  return null;
}
