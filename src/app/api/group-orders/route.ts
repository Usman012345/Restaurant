import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mutateOpsStore } from "@/lib/store";
import { createGroupOrderSchema, formatZodError } from "@/lib/validation";
import type { GroupOrderRecord } from "@/types/site";

export const dynamic = "force-dynamic";

function generateShareCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

function resolveExpiresAt(closeTime?: string): string {
  const fallback = new Date(Date.now() + 4 * 60 * 60 * 1000);
  if (!closeTime) return fallback.toISOString();

  // ISO datetime string
  const parsedDate = new Date(closeTime);
  if (!Number.isNaN(parsedDate.getTime()) && parsedDate.getTime() > Date.now()) {
    return parsedDate.toISOString();
  }

  // HH:MM 24h format for today
  const match = /^(\d{1,2}):(\d{2})$/.exec(closeTime);
  if (match) {
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
      const target = new Date();
      target.setHours(hours, minutes, 0, 0);
      if (target.getTime() <= Date.now()) {
        target.setDate(target.getDate() + 1);
      }
      return target.toISOString();
    }
  }

  return fallback.toISOString();
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = createGroupOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const now = new Date().toISOString();
    const id = crypto.randomUUID();

    const groupOrder = await mutateOpsStore((ops) => {
      let shareCode = generateShareCode();
      while (ops.groupOrders.some((g) => g.shareCode === shareCode)) {
        shareCode = generateShareCode();
      }

      const record: GroupOrderRecord = {
        id,
        shareCode,
        locationSlug: data.locationSlug,
        fulfillment: data.fulfillment,
        hostName: data.hostName,
        ...(data.hostEmail ? { hostEmail: data.hostEmail } : {}),
        ...(data.spendingLimitPkr
          ? { spendingLimitPkr: data.spendingLimitPkr }
          : {}),
        status: "open",
        participants: [
          {
            id: crypto.randomUUID(),
            name: data.hostName,
            joinedAt: now,
            items: [],
          },
        ],
        createdAt: now,
        expiresAt: resolveExpiresAt(data.closeTime),
      };

      ops.groupOrders.unshift(record);
      return record;
    });

    return NextResponse.json({ groupOrder }, { status: 201 });
  } catch (error) {
    console.error("POST /api/group-orders error:", error);
    return NextResponse.json(
      { error: "Failed to create group order." },
      { status: 500 }
    );
  }
}
