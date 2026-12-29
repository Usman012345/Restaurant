import { NextResponse } from "next/server";
import {
  formatZodError,
  loginOtpRequestSchema,
  normalizePhone,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginOtpRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const normalizedPhone = normalizePhone(parsed.data.phone);
    return NextResponse.json(
      {
        ok: true,
        phone: normalizedPhone,
        demoMode: true,
        message: "Verification code sent. Use 123456 in demo mode.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/auth/otp error:", error);
    return NextResponse.json(
      { error: "Failed to send verification code." },
      { status: 500 }
    );
  }
}
