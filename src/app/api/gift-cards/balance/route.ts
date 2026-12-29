import { NextResponse } from "next/server";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getOpsStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get("code")?.trim().toUpperCase();

    if (!code) {
      return NextResponse.json(
        { error: "Please provide a gift card code." },
        { status: 400 }
      );
    }

    const ops = await getOpsStore();
    const card = ops.giftCards.find(
      (gc) => gc.code.trim().toUpperCase() === code
    );

    if (!card) {
      const sample = TEMPLATE_CONFIG.identifiers.sampleGiftCardCodes[0] ?? "SDGC-1998-GOLD";
      return NextResponse.json(
        {
          error: `Gift card not found. Please verify your code (e.g. ${sample}).`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        code: card.code,
        balancePkr: card.balancePkr,
        initialAmountPkr: card.initialAmountPkr,
        active: card.active,
        themeId: card.themeId,
        recipientName: card.recipientName,
        createdAt: card.createdAt,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/gift-cards/balance error:", error);
    return NextResponse.json(
      { error: "Failed to look up gift card balance." },
      { status: 500 }
    );
  }
}
