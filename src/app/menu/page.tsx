import React, { Suspense } from "react";
import type { Metadata } from "next";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getFullStore, getSiteConfig } from "@/lib/store";
import { OrderingApp } from "@/components/menu/OrderingApp";
import type { LocationSlug } from "@/types/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  const branchNames = Object.values(site.locations)
    .map((loc) => loc.shortName)
    .join(" & ");
  return {
    title: `Order Online | ${site.brand.name} Menu (${branchNames})`,
    description: `Order authentic Lahori Mughlai, karahi, and charcoal BBQ online in PKR for pickup or delivery from ${site.brand.name} in ${branchNames}, ${TEMPLATE_CONFIG.regional.cityRegionLabel}.`,
  };
}

export default async function MenuLandingPage() {
  const { siteConfig: config, menuConfig: menu } = await getFullStore();
  const defaultLoc: LocationSlug =
    config?.homepage?.ourLocations?.defaultLocation ??
    TEMPLATE_CONFIG.regional.defaultLocationSlug;

  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white p-8 text-[#0D0D0D]">
          <div className="mx-auto max-w-7xl animate-pulse space-y-6">
            <div className="h-10 w-64 rounded-lg bg-[#F3F4F6]" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="h-32 rounded-xl bg-[#F3F4F6]" />
              <div className="h-32 rounded-xl bg-[#F3F4F6]" />
              <div className="h-32 rounded-xl bg-[#F3F4F6]" />
              <div className="h-32 rounded-xl bg-[#F3F4F6]" />
            </div>
          </div>
        </main>
      }
    >
      <OrderingApp
        initialLocation={defaultLoc}
        isUnfilteredLanding
        initialConfig={config}
        initialMenu={menu}
      />
    </Suspense>
  );
}
