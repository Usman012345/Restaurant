import { NextResponse } from "next/server";
import { z } from "zod";
import {
  PricingError,
  areCartItemsMergeable,
  computeCartTotals,
  repriceCartItems,
  resolveMenuItemSelection,
} from "@/lib/pricing";
import {
  getCartSession,
  getUserSession,
  normalizeCartSession,
  setCartCookieOnResponse,
  type CartSession,
} from "@/lib/session";
import { getMenuConfig, getOpsStore, getSiteConfig } from "@/lib/store";
import {
  formatZodError,
  fulfillmentSchema,
  locationSlugSchema,
  modifierSelectionSchema,
} from "@/lib/validation";
import type { FulfillmentType, LocationSlug } from "@/types/site";

export const dynamic = "force-dynamic";

const cartPostSchema = z.object({
  menuItemId: z.string().trim().min(1).optional(),
  itemId: z.string().trim().min(1).optional(),
  quantity: z.coerce.number().int().min(1).max(99).optional().default(1),
  selectedModifiers: z.array(modifierSelectionSchema).optional().default([]),
  specialInstructions: z.string().trim().max(300).optional(),
  locationSlug: locationSlugSchema.optional(),
  location: locationSlugSchema.optional(),
  fulfillment: fulfillmentSchema.optional(),
  orderType: fulfillmentSchema.optional(),
  scheduledFor: z.string().trim().max(80).nullable().optional(),
  scheduledTime: z.string().trim().max(80).nullable().optional(),
  deliveryAddress: z.string().trim().max(300).optional(),
  tipPercent: z.number().min(0).max(100).optional(),
  customTipPkr: z.number().int().min(0).max(100000).nullable().optional(),
  promoCode: z.string().trim().max(40).nullable().optional(),
  redeemPoints: z.number().int().min(0).max(1000000).nullable().optional(),
});

const cartPatchSchema = z.object({
  itemId: z.string().trim().min(1).optional(),
  quantity: z.coerce.number().int().min(0).max(99).optional(),
  specialInstructions: z.string().trim().max(300).optional(),
  locationSlug: locationSlugSchema.optional(),
  location: locationSlugSchema.optional(),
  fulfillment: fulfillmentSchema.optional(),
  orderType: fulfillmentSchema.optional(),
  scheduledFor: z.string().trim().max(80).nullable().optional(),
  scheduledTime: z.string().trim().max(80).nullable().optional(),
  deliveryAddress: z.string().trim().max(300).nullable().optional(),
  tipPercent: z.number().min(0).max(100).optional(),
  customTipPkr: z.number().int().min(0).max(100000).nullable().optional(),
  promoCode: z.string().trim().max(40).nullable().optional(),
  redeemPoints: z.number().int().min(0).max(1000000).nullable().optional(),
});

async function getAvailablePointsForSession(): Promise<number | undefined> {
  const user = await getUserSession();
  if (!user) return undefined;
  const ops = await getOpsStore();
  const account = ops.loyaltyAccounts.find((a) => a.id === user.accountId);
  return account?.pointsBalance;
}

function applyCartMetadataUpdates(
  current: CartSession,
  updates: {
    locationSlug?: LocationSlug;
    location?: LocationSlug;
    fulfillment?: FulfillmentType;
    orderType?: FulfillmentType;
    scheduledFor?: string | null;
    scheduledTime?: string | null;
    deliveryAddress?: string | null;
    tipPercent?: number;
    customTipPkr?: number | null;
    promoCode?: string | null;
    redeemPoints?: number | null;
  }
): { cart: CartSession; locationChanged: boolean } {
  const nextLocation = updates.locationSlug ?? updates.location ?? current.locationSlug;
  const locationChanged = nextLocation !== current.locationSlug;

  const nextFulfillment =
    updates.fulfillment ?? updates.orderType ?? current.fulfillment;

  const nextScheduled =
    updates.scheduledFor !== undefined
      ? updates.scheduledFor
      : updates.scheduledTime !== undefined
        ? updates.scheduledTime
        : current.scheduledFor;

  const nextAddress =
    updates.deliveryAddress === null
      ? undefined
      : updates.deliveryAddress !== undefined
        ? updates.deliveryAddress
        : current.deliveryAddress;

  const nextCustomTip =
    updates.customTipPkr === null
      ? undefined
      : updates.customTipPkr !== undefined
        ? updates.customTipPkr
        : updates.tipPercent !== undefined
          ? undefined
          : current.customTipPkr;

  const nextPromo =
    updates.promoCode === null
      ? undefined
      : updates.promoCode !== undefined
        ? updates.promoCode || undefined
        : current.promoCode;

  const nextRedeem =
    updates.redeemPoints === null
      ? undefined
      : updates.redeemPoints !== undefined
        ? updates.redeemPoints || undefined
        : current.redeemPoints;

  const nextCart = normalizeCartSession({
    ...current,
    locationSlug: nextLocation,
    location: nextLocation,
    fulfillment: nextFulfillment,
    orderType: nextFulfillment,
    scheduledFor: nextScheduled,
    scheduledTime: nextScheduled,
    deliveryAddress: nextAddress,
    tipPercent: updates.tipPercent ?? current.tipPercent,
    customTipPkr: nextCustomTip,
    promoCode: nextPromo,
    redeemPoints: nextRedeem,
  });

  return { cart: nextCart, locationChanged };
}

export async function GET() {
  try {
    const [rawCart, siteConfig, menuConfig, availableLoyaltyPoints] =
      await Promise.all([
        getCartSession(),
        getSiteConfig(),
        getMenuConfig(),
        getAvailablePointsForSession(),
      ]);

    const repricedItems = repriceCartItems(
      menuConfig,
      rawCart.locationSlug,
      rawCart.items
    );
    const cart = normalizeCartSession({ ...rawCart, items: repricedItems });
    const totals = computeCartTotals(cart, siteConfig.settings, {
      availableLoyaltyPoints,
    });

    return NextResponse.json(
      { cart, totals },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to load cart." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = cartPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const [currentCart, siteConfig, menuConfig, availableLoyaltyPoints] =
      await Promise.all([
        getCartSession(),
        getSiteConfig(),
        getMenuConfig(),
        getAvailablePointsForSession(),
      ]);

    const { cart: updatedMetaCart } = applyCartMetadataUpdates(currentCart, data);
    const items = repriceCartItems(
      menuConfig,
      updatedMetaCart.locationSlug,
      updatedMetaCart.items
    );

    const targetItemId = data.menuItemId ?? data.itemId;
    if (targetItemId) {
      const resolvedItem = resolveMenuItemSelection({
        menuConfig,
        menuItemId: targetItemId,
        locationSlug: updatedMetaCart.locationSlug,
        quantity: data.quantity,
        rawModifiers: data.selectedModifiers,
        specialInstructions: data.specialInstructions,
      });

      const existingIdx = items.findIndex((existing) =>
        areCartItemsMergeable(existing, resolvedItem)
      );
      if (existingIdx >= 0) {
        const existing = items[existingIdx];
        items[existingIdx] = {
          ...existing,
          quantity: Math.min(99, existing.quantity + resolvedItem.quantity),
        };
      } else {
        items.push(resolvedItem);
      }
    }

    const nextCart = normalizeCartSession({ ...updatedMetaCart, items });
    const totals = computeCartTotals(nextCart, siteConfig.settings, {
      availableLoyaltyPoints,
    });

    const response = NextResponse.json(
      { cart: nextCart, totals },
      { status: 200 }
    );
    setCartCookieOnResponse(response, nextCart);
    return response;
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to update cart." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = cartPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const [currentCart, siteConfig, menuConfig, availableLoyaltyPoints] =
      await Promise.all([
        getCartSession(),
        getSiteConfig(),
        getMenuConfig(),
        getAvailablePointsForSession(),
      ]);

    const { cart: updatedMetaCart } = applyCartMetadataUpdates(currentCart, data);
    let items = repriceCartItems(
      menuConfig,
      updatedMetaCart.locationSlug,
      updatedMetaCart.items
    );

    if (data.itemId) {
      const idx = items.findIndex((item) => item.id === data.itemId);
      if (idx === -1) {
        return NextResponse.json(
          { error: "Cart item not found." },
          { status: 404 }
        );
      }

      if (data.quantity !== undefined && data.quantity <= 0) {
        items = items.filter((item) => item.id !== data.itemId);
      } else {
        const target = items[idx];
        items[idx] = {
          ...target,
          ...(data.quantity !== undefined ? { quantity: data.quantity } : {}),
          ...(data.specialInstructions !== undefined
            ? {
                specialInstructions:
                  data.specialInstructions.trim() || undefined,
              }
            : {}),
        };
      }
    }

    const nextCart = normalizeCartSession({ ...updatedMetaCart, items });
    const totals = computeCartTotals(nextCart, siteConfig.settings, {
      availableLoyaltyPoints,
    });

    const response = NextResponse.json(
      { cart: nextCart, totals },
      { status: 200 }
    );
    setCartCookieOnResponse(response, nextCart);
    return response;
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("PATCH /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to modify cart." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    let itemId = url.searchParams.get("itemId") || undefined;

    if (!itemId) {
      const body = (await request.json().catch(() => null)) as {
        itemId?: string;
      } | null;
      if (body && typeof body.itemId === "string" && body.itemId.trim()) {
        itemId = body.itemId.trim();
      }
    }

    const [currentCart, siteConfig, menuConfig, availableLoyaltyPoints] =
      await Promise.all([
        getCartSession(),
        getSiteConfig(),
        getMenuConfig(),
        getAvailablePointsForSession(),
      ]);

    const items = itemId
      ? repriceCartItems(
          menuConfig,
          currentCart.locationSlug,
          currentCart.items.filter((item) => item.id !== itemId)
        )
      : [];

    const nextCart = normalizeCartSession({
      ...currentCart,
      items,
      ...(items.length === 0 ? { customTipPkr: undefined, redeemPoints: undefined } : {}),
    });
    const totals = computeCartTotals(nextCart, siteConfig.settings, {
      availableLoyaltyPoints,
    });

    const response = NextResponse.json(
      { cart: nextCart, totals },
      { status: 200 }
    );
    setCartCookieOnResponse(response, nextCart);
    return response;
  } catch (error) {
    console.error("DELETE /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to clear cart." },
      { status: 500 }
    );
  }
}
