import type { Metadata } from "next";
import { Gift } from "lucide-react";
import { GiftCardsClient } from "@/components/gift-cards/GiftCardsClient";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `Gift Cards | ${site.brand.name}`,
    description: site.pages.giftCards.description,
  };
}

export default async function GiftCardsPage() {
  const site = await getSiteConfig();
  const { giftCards } = site.pages;

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-14 text-center sm:px-8 md:py-20">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            <Gift className="h-4 w-4" />
            Digital E-Gift Cards
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            {giftCards.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            {giftCards.subtitle}
          </p>
          <p className="mx-auto mt-2 max-w-xl text-sm text-mercury-ui-text-placeholder">
            {giftCards.description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-section-content px-5 py-12 sm:px-8 md:py-16">
        <GiftCardsClient
          giftCards={giftCards}
          brand={site.brand}
          settings={site.settings}
          locations={site.locations}
        />
      </section>
    </main>
  );
}
