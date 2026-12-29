import type { Metadata } from "next";
import { Search } from "lucide-react";
import { GiftCardCheckClient } from "@/components/gift-cards/GiftCardCheckClient";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  const branchNames = Object.values(site.locations)
    .map((l) => l.shortName)
    .join(" and ");
  return {
    title: `Check Gift Card Balance | ${site.brand.name}`,
    description: `Look up your remaining ${site.brand.name} e-gift card balance in PKR for dine-in and online ordering in ${branchNames}.`,
  };
}

export default async function GiftCardCheckPage() {
  const site = await getSiteConfig();
  const branchNames = Object.values(site.locations)
    .map((l) => l.shortName)
    .join(" or ");

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-14 text-center sm:px-8 md:py-20">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            <Search className="h-4 w-4" />
            Gift Card Balance Lookup
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            Check Your Gift Card
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-mercury-ui-text-secondary">
            Verify your remaining PKR balance before dining in or placing an
            online order at {branchNames}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-section-content px-5 py-12 sm:px-8 md:py-16">
        <GiftCardCheckClient
          giftCards={site.pages.giftCards}
          brand={site.brand}
          locations={site.locations}
        />
      </section>
    </main>
  );
}
