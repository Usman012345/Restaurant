import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, FileText, GlassWater } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.pages.drinksMenu.title} | ${site.brand.name}`,
    description: site.pages.drinksMenu.subtitle,
  };
}

export default async function DrinksMenuPage() {
  const site = await getSiteConfig();
  const { drinksMenu, beverages } = site.pages;
  const defaultLoc =
    site.homepage.ourLocations.defaultLocation ??
    TEMPLATE_CONFIG.regional.defaultLocationSlug;

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <Link
            href="/page/beverages"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Beverages &amp; Chai
          </Link>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl text-white">
            {drinksMenu.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            {drinksMenu.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
        {/* Primary Drinks PDF Card */}
        <div className="rounded-3xl border border-mercury-ui-brand-primary/50 bg-gradient-to-br from-[#231B12] via-mercury-ui-tertiary to-[#121212] p-8 sm:p-12 shadow-2xl">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-mercury-ui-brand-primary/40 bg-mercury-ui-brand-primary/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                <FileText className="h-3.5 w-3.5" />
                Complete Zero-Proof Beverage List (PDF)
              </div>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl text-white">
                {site.brand.name} Full Beverages Menu
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-mercury-ui-text-secondary">
                Includes hand-churned Pede Wali Sweet Lassi, Chaunsa Mango
                Lassi, Lahori Mint Margarita, seasonal falsa &amp; tamarind
                coolers, Zafrani Badam Sharbat, Karak Doodh Patti, and Kashmiri
                Gulabi Chai.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={drinksMenu.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-7 py-4 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
              >
                <Download className="h-4 w-4" />
                Open Drinks Menu PDF
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Highlighted Pours Preview */}
        <div className="mt-14">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            <GlassWater className="h-4 w-4" />
            Featured Selections
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {beverages.featuredDrinks.map((drink) => (
              <div
                key={drink.id}
                className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6"
              >
                <span className="text-[11px] uppercase tracking-wider text-mercury-ui-brand-primary">
                  {drink.category}
                </span>
                <h3 className="mt-2 font-display text-2xl text-white">
                  {drink.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-mercury-ui-text-secondary">
                  {drink.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7">
          <div>
            <h3 className="font-display text-2xl text-white">
              Browse Food &amp; Takeout Menus
            </h3>
            <p className="mt-1 text-sm text-mercury-ui-text-secondary">
              Explore our printable dine-in PDF menus or order zero-proof
              drinks online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/page/pdf-menus"
              className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
            >
              All Dine-In PDF Menus
            </Link>
            <Link
              href={`/menu/${defaultLoc}`}
              className="rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
            >
              Order Online
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
