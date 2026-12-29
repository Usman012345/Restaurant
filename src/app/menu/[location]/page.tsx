import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocationSlug, TEMPLATE_CONFIG } from "@/config/site.config";
import { getFullStore, getSiteConfig } from "@/lib/store";
import { OrderingApp } from "@/components/menu/OrderingApp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ location: string }>;
}): Promise<Metadata> {
  const { location } = await params;
  const normalized = location.toLowerCase();
  const site = await getSiteConfig();

  if (!isValidLocationSlug(normalized)) {
    return {
      title: `Location Not Found | ${site.brand.name}`,
    };
  }

  const branch = site.locations[normalized];
  return {
    title: `${site.brand.name} ${branch.shortName} Menu | Order Online`,
    description: `Order authentic Lahori Mughlai, karahi, and charcoal BBQ online in PKR for pickup or delivery from ${site.brand.name} in ${branch.shortName}, ${TEMPLATE_CONFIG.regional.cityRegionLabel}.`,
  };
}

export default async function LocationMenuPage({
  params,
}: {
  params: Promise<{ location: string }>;
}) {
  const { location } = await params;
  const normalized = location.toLowerCase();

  if (!isValidLocationSlug(normalized)) {
    notFound();
  }

  const { siteConfig: config, menuConfig: menu } = await getFullStore();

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
        initialLocation={normalized}
        isUnfilteredLanding={false}
        initialConfig={config}
        initialMenu={menu}
      />
    </Suspense>
  );
}
