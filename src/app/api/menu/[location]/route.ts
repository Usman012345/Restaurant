import { NextResponse } from "next/server";
import { isValidLocationSlug, LOCATION_SLUGS } from "@/config/site.config";
import { getResolvedItemName } from "@/lib/pricing";
import { getMenuConfig, getSiteConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ location: string }> }
) {
  try {
    const { location } = await context.params;
    if (!isValidLocationSlug(location)) {
      return NextResponse.json(
        {
          error: `Invalid location. Expected one of: ${LOCATION_SLUGS.join(", ")}.`,
        },
        { status: 400 }
      );
    }

    const [siteConfig, menuConfig] = await Promise.all([
      getSiteConfig(),
      getMenuConfig(),
    ]);

    const locationInfo = siteConfig.locations[location];
    const categories = menuConfig.categoriesByLocation[location] ?? [];

    const resolvedItems = menuConfig.items
      .filter((item) => item.availableByLocation[location])
      .map((item) => ({
        ...item,
        name: getResolvedItemName(item, location),
        pricePkr: item.pricePkrByLocation[location],
      }));

    const mostOrdered = resolvedItems.filter(
      (item) => item.mostOrderedByLocation[location]
    );

    return NextResponse.json(
      {
        location: locationInfo,
        categories,
        categorySubtitles: menuConfig.categorySubtitles,
        mostOrdered,
        items: resolvedItems,
        settings: {
          onlineOrderingPaused: siteConfig.settings.onlineOrderingPaused,
          pausedMessage: siteConfig.settings.pausedMessage,
          taxRate: siteConfig.settings.taxRate,
          loyaltyPointsPerUnit: siteConfig.settings.loyaltyPointsPerUnit,
          deliveryFeePkr: siteConfig.settings.deliveryFeePkr,
          minDeliveryOrderPkr: siteConfig.settings.minDeliveryOrderPkr,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/menu/[location] error:", error);
    return NextResponse.json(
      { error: "Failed to load menu for location." },
      { status: 500 }
    );
  }
}
