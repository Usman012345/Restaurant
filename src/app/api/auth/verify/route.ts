import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { setUserCookieOnResponse } from "@/lib/session";
import { mutateOpsStore } from "@/lib/store";
import {
  formatZodError,
  loginOtpVerifySchema,
  normalizePhone,
} from "@/lib/validation";
import type { LoyaltyAccount } from "@/types/site";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginOtpVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const normalizedPhone = normalizePhone(parsed.data.phone);
    const now = new Date().toISOString();

    const account = await mutateOpsStore((ops) => {
      let existing = ops.loyaltyAccounts.find(
        (acc) => normalizePhone(acc.phone) === normalizedPhone
      );

      if (!existing) {
        existing = {
          id: crypto.randomUUID(),
          phone: normalizedPhone,
          ...(parsed.data.email ? { email: parsed.data.email } : {}),
          ...(parsed.data.name ? { name: parsed.data.name } : {}),
          pointsBalance: 0,
          lifetimePoints: 0,
          transactions: [],
          createdAt: now,
          updatedAt: now,
        } satisfies LoyaltyAccount;
        ops.loyaltyAccounts.unshift(existing);
      } else {
        if (parsed.data.name) existing.name = parsed.data.name;
        if (parsed.data.email) existing.email = parsed.data.email;
        existing.updatedAt = now;
      }

      return existing;
    });

    const response = NextResponse.json(
      {
        authenticated: true,
        account,
      },
      { status: 200 }
    );

    setUserCookieOnResponse(response, {
      accountId: account.id,
      phone: account.phone,
      name: account.name,
      email: account.email,
      iat: Date.now(),
    });

    return response;
  } catch (error) {
    console.error("POST /api/auth/verify error:", error);
    return NextResponse.json(
      { error: "Failed to verify code." },
      { status: 500 }
    );
  }
}
