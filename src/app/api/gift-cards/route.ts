import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { computeGiftCardFeePkr, formatPkr } from "@/lib/pricing";
import { getSiteConfig, mutateOpsStore } from "@/lib/store";
import { formatZodError, giftCardPurchaseSchema } from "@/lib/validation";
import type { GiftCardRecord } from "@/types/site";

export const dynamic = "force-dynamic";

function generateGiftCardCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i++) {
    part1 += chars[bytes[i] % chars.length];
    part2 += chars[bytes[i + 4] % chars.length];
  }
  return `${TEMPLATE_CONFIG.identifiers.giftCardPrefix}-${part1}-${part2}`;
}

async function createStripePaymentIntent(params: {
  secretKey: string;
  amountPkr: number;
  brandName: string;
  recipientEmail: string;
  purchaserEmail: string;
}) {
  // Stripe requires smallest currency unit (paisas for PKR) at its API boundary
  const stripeAmount = Math.round(
    params.amountPkr * TEMPLATE_CONFIG.currency.stripeMinorUnitMultiplier
  );

  const form = new URLSearchParams({
    amount: String(stripeAmount),
    currency: TEMPLATE_CONFIG.currency.stripeCurrency,
    "automatic_payment_methods[enabled]": "true",
    description: `${params.brandName} Digital Gift Card for ${params.recipientEmail}`,
    receipt_email: params.purchaserEmail,
  });

  const response = await fetch("https://api.stripe.com/v1/payment_intents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
    cache: "no-store",
  });

  const payload = (await response.json()) as {
    id?: string;
    client_secret?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.id || !payload.client_secret) {
    throw new Error(
      payload.error?.message || "Failed to initialize Stripe PaymentIntent."
    );
  }

  return {
    id: payload.id,
    clientSecret: payload.client_secret,
  };
}

async function verifyStripePaymentIntent(params: {
  secretKey: string;
  paymentIntentId: string;
  expectedAmountPkr: number;
}) {
  const response = await fetch(
    `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(params.paymentIntentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${params.secretKey}`,
      },
      cache: "no-store",
    }
  );

  const payload = (await response.json()) as {
    status?: string;
    amount?: number;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(
      payload.error?.message || "Unable to verify Stripe payment."
    );
  }

  if (payload.status !== "succeeded") {
    throw new Error(
      `Stripe payment has not succeeded yet (status: ${payload.status ?? "unknown"}).`
    );
  }

  const expectedStripeAmount = Math.round(
    params.expectedAmountPkr * TEMPLATE_CONFIG.currency.stripeMinorUnitMultiplier
  );
  if (payload.amount !== expectedStripeAmount) {
    throw new Error("Stripe payment amount does not match gift card total.");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = giftCardPurchaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const siteConfig = await getSiteConfig();
    const { minAmountPkr, maxAmountPkr, themes } = siteConfig.pages.giftCards;

    if (data.amountPkr < minAmountPkr || data.amountPkr > maxAmountPkr) {
      return NextResponse.json(
        {
          error: `Gift card amount must be between ${formatPkr(minAmountPkr)} and ${formatPkr(maxAmountPkr)}.`,
        },
        { status: 400 }
      );
    }

    const validTheme = themes.some((t) => t.id === data.themeId);
    if (!validTheme) {
      return NextResponse.json(
        { error: "Selected gift card design theme was not found." },
        { status: 400 }
      );
    }

    const serviceFeePkr = computeGiftCardFeePkr(
      data.amountPkr,
      siteConfig.settings.giftCardFeeRate
    );
    const totalChargedPkr = data.amountPkr + serviceFeePkr;

    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (stripeKey && data.createPaymentIntent) {
      const intent = await createStripePaymentIntent({
        secretKey: stripeKey,
        amountPkr: totalChargedPkr,
        brandName: siteConfig.brand.name,
        recipientEmail: data.recipientEmail,
        purchaserEmail: data.purchaserEmail,
      });

      return NextResponse.json(
        {
          requiresPayment: true,
          paymentIntentId: intent.id,
          clientSecret: intent.clientSecret,
          amountPkr: data.amountPkr,
          serviceFeePkr,
          totalChargedPkr,
        },
        { status: 200 }
      );
    }

    if (stripeKey) {
      if (!data.paymentIntentId) {
        return NextResponse.json(
          {
            error:
              "A verified Stripe paymentIntentId is required to issue a gift card when Stripe payments are enabled.",
          },
          { status: 400 }
        );
      }
      await verifyStripePaymentIntent({
        secretKey: stripeKey,
        paymentIntentId: data.paymentIntentId,
        expectedAmountPkr: totalChargedPkr,
      });
    }

    const giftCard = await mutateOpsStore((ops) => {
      let code = generateGiftCardCode();
      while (ops.giftCards.some((gc) => gc.code.toUpperCase() === code)) {
        code = generateGiftCardCode();
      }

      const record: GiftCardRecord = {
        id: crypto.randomUUID(),
        code,
        themeId: data.themeId,
        initialAmountPkr: data.amountPkr,
        balancePkr: data.amountPkr,
        serviceFeePkr,
        totalChargedPkr,
        purchaserName: data.purchaserName,
        purchaserEmail: data.purchaserEmail,
        recipientName: data.recipientName,
        recipientEmail: data.recipientEmail,
        ...(data.message ? { message: data.message } : {}),
        ...(data.deliveryDate ? { deliveryDate: data.deliveryDate } : {}),
        active: true,
        createdAt: new Date().toISOString(),
      };

      ops.giftCards.unshift(record);
      return record;
    });

    return NextResponse.json(
      {
        giftCard,
        mode: stripeKey && data.paymentIntentId ? "stripe" : "demo",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/gift-cards error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to purchase gift card.",
      },
      { status: 500 }
    );
  }
}
