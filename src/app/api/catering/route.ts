import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mutateOpsStore } from "@/lib/store";
import {
  cateringSchema,
  formatZodError,
  normalizePhone,
} from "@/lib/validation";
import type { CateringRecord } from "@/types/site";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = cateringSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    if (data.fulfillment === "Delivery" && !data.deliveryAddress?.trim()) {
      return NextResponse.json(
        { error: "Delivery address is required when fulfillment is Delivery." },
        { status: 400 }
      );
    }

    const inquiry = await mutateOpsStore((ops) => {
      const record: CateringRecord = {
        id: crypto.randomUUID(),
        locationSlug: data.locationSlug,
        fulfillment: data.fulfillment,
        eventDate: data.eventDate,
        ...(data.eventTime ? { eventTime: data.eventTime } : {}),
        guestRange: data.guestRange,
        ...(data.eventType ? { eventType: data.eventType } : {}),
        contactName: data.contactName,
        contactEmail: data.contactEmail,
        contactPhone: normalizePhone(data.contactPhone),
        ...(data.companyName ? { companyName: data.companyName } : {}),
        ...(data.deliveryAddress
          ? { deliveryAddress: data.deliveryAddress }
          : {}),
        ...(data.notes ? { notes: data.notes } : {}),
        status: "new",
        createdAt: new Date().toISOString(),
      };
      ops.cateringInquiries.unshift(record);
      return record;
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/catering error:", error);
    return NextResponse.json(
      { error: "Failed to submit catering inquiry." },
      { status: 500 }
    );
  }
}
