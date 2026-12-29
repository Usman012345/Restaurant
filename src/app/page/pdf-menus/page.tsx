import type { Metadata } from "next";
import Link from "next/link";
import { Download, ExternalLink, FileText, UtensilsCrossed } from "lucide-react";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.pages.pdfMenus.title} | ${site.brand.name}`,
    description: site.pages.pdfMenus.subtitle,
  };
}

export default async function PdfMenusPage() {
  const site = await getSiteConfig();
  const { pdfMenus } = site.pages;
  const locationsList = Object.values(site.locations);

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Header */}
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
                <FileText className="h-4 w-4" />
                Downloadable Dine-In Menus
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
                {pdfMenus.title}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-mercury-ui-text-secondary">
                {pdfMenus.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {locationsList.map((loc, idx) => (
                <Link
                  key={loc.slug}
                  href={`/menu/${loc.slug}`}
                  className={
                    idx === 0
                      ? "inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
                      : "rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
                  }
                >
                  {idx === 0 && <UtensilsCrossed className="h-4 w-4" />}
                  Order Online ({loc.shortName})
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PDF Menu Cards */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pdfMenus.items.map((menu, index) => {
            const isFullMenu = index === 0 || menu.id === "pdf-full";
            return (
              <a
                key={menu.id}
                href={menu.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex flex-col justify-between rounded-3xl border p-7 transition ${
                  isFullMenu
                    ? "border-mercury-ui-brand-primary/60 bg-gradient-to-br from-[#231B12] to-mercury-ui-tertiary sm:col-span-2 lg:col-span-1"
                    : "border-white/10 bg-mercury-ui-tertiary hover:border-mercury-ui-brand-primary/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-mercury-ui-brand-primary/35 bg-mercury-ui-brand-primary/10 text-mercury-ui-brand-primary">
                      <FileText className="h-5 w-5" />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-mercury-ui-primary px-3 py-1 text-[11px] uppercase tracking-wider text-mercury-ui-text-placeholder">
                      PDF
                      <ExternalLink className="h-3 w-3 text-mercury-ui-brand-primary" />
                    </span>
                  </div>

                  <h2 className="mt-5 font-display text-2xl sm:text-3xl text-white group-hover:text-mercury-ui-brand-primary transition-colors">
                    {menu.title}
                  </h2>
                  {menu.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-mercury-ui-text-secondary">
                      {menu.description}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center gap-2 text-sm font-medium text-mercury-ui-brand-primary">
                  <Download className="h-4 w-4" />
                  Open {menu.title} PDF
                </div>
              </a>
            );
          })}
        </div>

        <div className="mt-12 rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-2xl text-white">
              Looking for lassi, sharbats &amp; chai?
            </h3>
            <p className="mt-1 text-sm text-mercury-ui-text-secondary">
              View our dedicated zero-proof beverages &amp; artisanal chai PDF menu.
            </p>
          </div>
          <Link
            href="/page/drinks-menu"
            className="rounded-full border border-mercury-ui-brand-primary px-6 py-3 text-sm font-medium text-mercury-ui-brand-primary transition hover:bg-mercury-ui-brand-primary hover:text-mercury-ui-brand-accessible-over-primary"
          >
            Go to Beverages Menu
          </Link>
        </div>
      </section>
    </main>
  );
}
