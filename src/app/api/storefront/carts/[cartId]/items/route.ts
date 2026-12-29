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
} from "@/lib/session";
import { getMenuConfig, getOpsStore, getSiteConfig } from "@/lib/store";
import {
  formatZodError,
  fulfillmentSchema,
  locationSlugSchema,
  modifierSelectionSchema,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

const storefrontCartItemSchema = z.object({
  id: z.string().trim().optional(),
  cartItemId: z.string().trim().optional(),
  menuItemId: z.string().trim().min(1).optional(),
  itemId: z.string().trim().min(1).optional(),
  quantity: z.coerce.number().int().min(0).max(99).default(1),
  selectedModifiers: z.array(modifierSelectionSchema).optional(),
  modifiers: z.array(modifierSelectionSchema).optional(),
  specialInstructions: z.string().trim().max(300).optional(),
  notes: z.string().trim().max(300).optional(),
  locationSlug: locationSlugSchema.optional(),
  location: locationSlugSchema.optional(),
  fulfillment: fulfillmentSchema.optional(),
  orderType: fulfillmentSchema.optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ cartId: string }> }
) {
  try {
    const { cartId } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = storefrontCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const [currentCart, siteConfig, menuConfig, userSession] = await Promise.all([
      getCartSession(),
      getSiteConfig(),
      getMenuConfig(),
      getUserSession(),
    ]);

    const activeLocation =
      data.locationSlug ?? data.location ?? currentCart.locationSlug;
    const activeFulfillment =
      data.fulfillment ?? data.orderType ?? currentCart.fulfillment;

    let items = repriceCartItems(menuConfig, activeLocation, currentCart.items);
    const existingCartItemId = data.cartItemId ?? data.id;
    const menuItemId = data.menuItemId ?? data.itemId;
    const rawModifiers = data.selectedModifiers ?? data.modifiers ?? [];
    const specialInstructions = data.specialInstructions ?? data.notes;

    let affectedItem = null;

    if (existingCartItemId && data.quantity === 0) {
      items = items.filter((item) => item.id !== existingCartItemId);
    } else if (existingCartItemId) {
      const idx = items.findIndex((item) => item.id === existingCartItemId);
      if (idx >= 0) {
        const targetMenuItemId = menuItemId ?? items[idx].menuItemId;
        const resolved = resolveMenuItemSelection({
          menuConfig,
          menuItemId: targetMenuItemId,
          locationSlug: activeLocation,
          quantity: Math.max(1, data.quantity),
          rawModifiers,
          specialInstructions:
            specialInstructions ?? items[idx].specialInstructions,
          existingId: existingCartItemId,
        });
        items[idx] = resolved;
        affectedItem = resolved;
      } else if (menuItemId) {
        const resolved = resolveMenuItemSelection({
          menuConfig,
          menuItemId,
          locationSlug: activeLocation,
          quantity: Math.max(1, data.quantity),
          rawModifiers,
          specialInstructions,
          existingId: existingCartItemId,
        });
        items.push(resolved);
        affectedItem = resolved;
      } else {
        return NextResponse.json(
          { error: "Cart item not found and no menuItemId provided." },
          { status: 404 }
        );
      }
    } else {
      if (!menuItemId) {
        return NextResponse.json(
          { error: "menuItemId or itemId is required." },
          { status: 400 }
        );
      }

      if (data.quantity === 0) {
        return NextResponse.json(
          { error: "Quantity must be at least 1 when adding an item." },
          { status: 400 }
        );
      }

      const resolved = resolveMenuItemSelection({
        menuConfig,
        menuItemId,
        locationSlug: activeLocation,
        quantity: data.quantity,
        rawModifiers,
        specialInstructions,
      });

      const mergeIdx = items.findIndex((existing) =>
        areCartItemsMergeable(existing, resolved)
      );
      if (mergeIdx >= 0) {
        items[mergeIdx] = {
          ...items[mergeIdx],
          quantity: Math.min(99, items[mergeIdx].quantity + resolved.quantity),
        };
        affectedItem = items[mergeIdx];
      } else {
        items.push(resolved);
        affectedItem = resolved;
      }
    }

    const nextCart = normalizeCartSession({
      ...currentCart,
      cartId:
        cartId && cartId !== "default" && currentCart.items.length === 0
          ? cartId
          : currentCart.cartId,
      locationSlug: activeLocation,
      location: activeLocation,
      fulfillment: activeFulfillment,
      orderType: activeFulfillment,
      items,
    });

    let availableLoyaltyPoints: number | undefined;
    if (userSession) {
      const ops = await getOpsStore();
      availableLoyaltyPoints = ops.loyaltyAccounts.find(
        (a) => a.id === userSession.accountId
      )?.pointsBalance;
    }

    const totals = computeCartTotals(nextCart, siteConfig.settings, {
      availableLoyaltyPoints,
    });

    const response = NextResponse.json(
      {
        cartId: nextCart.cartId,
        cart: nextCart,
        totals,
        item: affectedItem,
      },
      { status: 200 }
    );
    setCartCookieOnResponse(response, nextCart);
    return response;
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/storefront/carts/[cartId]/items error:", error);
    return NextResponse.json(
      { error: "Failed to update cart item." },
      { status: 500 }
    );
  }
}
