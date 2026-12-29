import { NextResponse } from "next/server";
import { isValidLocationSlug, TEMPLATE_CONFIG } from "@/config/site.config";
import { getResolvedItemName } from "@/lib/pricing";
import { getCartSession } from "@/lib/session";
import { getMenuConfig } from "@/lib/store";
import type { LocationSlug } from "@/types/site";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ cartId: string }> }
) {
  try {
    const { cartId } = await context.params;
    const url = new URL(request.url);
    const queryLoc = url.searchParams.get("location");

    const [cart, menuConfig] = await Promise.all([
      getCartSession(),
      getMenuConfig(),
    ]);

    const locationSlug: LocationSlug =
      queryLoc && isValidLocationSlug(queryLoc) ? queryLoc : cart.locationSlug;

    const inCartIds = new Set(cart.items.map((item) => item.menuItemId));

    const availableUpsells = TEMPLATE_CONFIG.identifiers.upsellItemIds
      .map((id) => menuConfig.items.find((item) => item.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .filter((item) => item.availableByLocation[locationSlug]);

    const notInCart = availableUpsells.filter((item) => !inCartIds.has(item.id));
    const selected = notInCart.length > 0 ? notInCart : availableUpsells;

    const recommendations = selected.map((item) => ({
      ...item,
      name: getResolvedItemName(item, locationSlug),
      pricePkr: item.pricePkrByLocation[locationSlug],
    }));

    return NextResponse.json(
      {
        cartId: cartId === "default" ? cart.cartId : cartId,
        heading: "Goes well with",
        locationSlug,
        recommendations,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "GET /api/storefront/carts/[cartId]/recommendations error:",
      error
    );
    return NextResponse.json(
      { error: "Failed to load recommendations." },
      { status: 500 }
    );
  }
}
