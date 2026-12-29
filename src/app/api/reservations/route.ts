import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getSiteConfig, mutateOpsStore } from "@/lib/store";
import {
  formatZodError,
  normalizePhone,
  reservationSchema,
} from "@/lib/validation";
import type { ReservationRecord } from "@/types/site";

export const dynamic = "force-dynamic";

function generateConfirmationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let code = `${TEMPLATE_CONFIG.identifiers.reservationPrefix}-`;
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = reservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const siteConfig = await getSiteConfig();
    const locationConfig = siteConfig.locations[data.locationSlug];

    if (!locationConfig?.reservationsEnabled) {
      return NextResponse.json(
        {
          error: `Online reservations are currently unavailable for ${locationConfig?.name ?? data.locationSlug}.`,
        },
        { status: 503 }
      );
    }

    const reservation = await mutateOpsStore((ops) => {
      const record: ReservationRecord = {
        id: crypto.randomUUID(),
        confirmationCode: generateConfirmationCode(),
        locationSlug: data.locationSlug,
        date: data.date,
        time: data.time,
        partySize: data.partySize,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: normalizePhone(data.guestPhone),
        ...(data.occasion ? { occasion: data.occasion } : {}),
        ...(data.seatingPreference
          ? { seatingPreference: data.seatingPreference }
          : {}),
        ...(data.specialRequests
          ? { specialRequests: data.specialRequests }
          : {}),
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      ops.reservations.unshift(record);
      return record;
    });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reservations error:", error);
    return NextResponse.json(
      { error: "Failed to submit reservation." },
      { status: 500 }
    );
  }
}
