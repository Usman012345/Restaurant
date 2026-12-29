import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { requireAdminSession } from "@/lib/admin-auth";
import { getOpsStore, getSiteConfig, mutateOpsStore } from "@/lib/store";
import { formatZodError } from "@/lib/validation";
import type { GiftCardRecord } from "@/types/site";

export const dynamic = "force-dynamic";

const createCompGiftCardSchema = z.object({
  amountPkr: z.coerce.number().int().min(100).max(500000),
  recipientName: z.string().trim().min(1).max(100),
  recipientEmail: z.string().trim().email(),
  themeId: z.string().trim().min(1).default("gift-card"),
  message: z.string().trim().max(500).optional(),
  code: z.string().trim().min(4).max(32).optional(),
});

const patchGiftCardSchema = z
  .object({
    id: z.string().trim().optional(),
    code: z.string().trim().optional(),
    balancePkr: z.coerce.number().int().min(0).max(500000).optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => Boolean(data.id || data.code), {
    message: "Either id or code is required.",
  });

function generateCompCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let p1 = "";
  let p2 = "";
  for (let i = 0; i < 4; i++) {
    p1 += chars[bytes[i] % chars.length];
    p2 += chars[bytes[i + 4] % chars.length];
  }
  return `${TEMPLATE_CONFIG.identifiers.giftCardPrefix}-${p1}-${p2}`;
}

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const ops = await getOpsStore();
    return NextResponse.json(
      { giftCards: ops.giftCards },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/admin/gift-cards error:", error);
    return NextResponse.json(
      { error: "Failed to load gift cards." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createCompGiftCardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const siteConfig = await getSiteConfig();
    const giftCard = await mutateOpsStore((ops) => {
      let code = data.code ? data.code.toUpperCase() : generateCompCode();
      if (
        data.code &&
        ops.giftCards.some((gc) => gc.code.toUpperCase() === code)
      ) {
        throw new Error(`Gift card code "${code}" already exists.`);
      }
      while (ops.giftCards.some((gc) => gc.code.toUpperCase() === code)) {
        code = generateCompCode();
      }

      const record: GiftCardRecord = {
        id: crypto.randomUUID(),
        code,
        themeId: data.themeId,
        initialAmountPkr: data.amountPkr,
        balancePkr: data.amountPkr,
        serviceFeePkr: 0,
        totalChargedPkr: 0,
        purchaserName: `${siteConfig.brand.name} Admin (Complimentary)`,
        purchaserEmail: TEMPLATE_CONFIG.regional.contactEmail,
        recipientName: data.recipientName,
        recipientEmail: data.recipientEmail,
        ...(data.message ? { message: data.message } : {}),
        active: true,
        createdAt: new Date().toISOString(),
      };

      ops.giftCards.unshift(record);
      return record;
    });

    return NextResponse.json({ giftCard }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create complimentary gift card.";
    const status = message.includes("already exists") ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json().catch(() => null);
    const parsed = patchGiftCardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const updated = await mutateOpsStore((ops) => {
      const targetCode = data.code?.trim().toUpperCase();
      const card = ops.giftCards.find(
        (gc) =>
          (data.id && gc.id === data.id) ||
          (targetCode && gc.code.toUpperCase() === targetCode)
      );
      if (!card) {
        return null;
      }

      if (typeof data.balancePkr === "number") {
        card.balancePkr = data.balancePkr;
      }
      if (typeof data.active === "boolean") {
        card.active = data.active;
      }
      return card;
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Gift card not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ giftCard: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/admin/gift-cards error:", error);
    return NextResponse.json(
      { error: "Failed to update gift card." },
      { status: 500 }
    );
  }
}
