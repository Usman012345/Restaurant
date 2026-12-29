import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, GlassWater, Sparkles } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { LightboxGallery } from "@/components/gallery/LightboxGallery";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.pages.beverages.title} | ${site.brand.name}`,
    description: site.pages.beverages.subtitle,
  };
}

export default async function BeveragesPage() {
  const site = await getSiteConfig();
  const { beverages } = site.pages;
  const defaultLoc =
    site.homepage.ourLocations.defaultLocation ??
    TEMPLATE_CONFIG.regional.defaultLocationSlug;

  const editorialImages = beverages.images.slice(0, 3);
  const galleryImages = beverages.images.slice(3, 9);

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Header */}
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
              <GlassWater className="h-4 w-4" />
              Artisanal Sharbats · Zero Proof · Traditional Lassi &amp; Chai
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
              {beverages.title}
            </h1>
            <p className="mt-4 text-lg text-mercury-ui-text-secondary">{beverages.subtitle}</p>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-mercury-ui-text-placeholder">
              {beverages.intro}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={beverages.drinksMenuHref || "/page/drinks-menu"}
                className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
              >
                <FileText className="h-4 w-4" />
                {beverages.drinksMenuLabel || "View full drinks menu PDF"}
              </Link>
              <Link
                href={`/menu/${defaultLoc}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
              >
                Order Lassi, Chai &amp; Coolers Online
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Editorial Photos */}
      {editorialImages.length > 0 && (
        <section className="mx-auto max-w-section-content px-5 py-14 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {editorialImages.map((img, i) => (
              <div
                key={`${img.url}-${i}`}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary"
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Signature Drinks Editorial Section */}
      <section className="mx-auto max-w-section-content px-5 py-10 sm:px-8 md:py-16">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            From the Sharbat &amp; Chai Bar
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">
            Signature pours &amp; botanical refreshers
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {beverages.featuredDrinks.map((drink) => (
            <div
              key={drink.id}
              className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7 flex flex-col justify-between"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mercury-ui-brand-primary/40 bg-mercury-ui-brand-primary/10 px-3 py-1 text-xs font-medium text-mercury-ui-brand-primary">
                  <Sparkles className="h-3 w-3" />
                  {drink.category}
                </span>
                <h3 className="mt-4 font-display text-2xl sm:text-3xl text-white">
                  {drink.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-mercury-ui-text-secondary">
                  {drink.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6-Photo Interactive Lightbox Gallery */}
      <section className="border-t border-white/10 bg-mercury-ui-tertiary/40">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                Beverage Gallery
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">
                Pours, spices &amp; refreshments
              </h2>
            </div>
            <p className="text-xs text-mercury-ui-text-placeholder">
              Click any photo to open full view
            </p>
          </div>

          <LightboxGallery
            images={galleryImages.length > 0 ? galleryImages : beverages.images}
            columns={3}
          />

          <div className="mt-14 rounded-3xl border border-mercury-ui-brand-primary/30 bg-mercury-ui-tertiary p-8 text-center">
            <h3 className="font-display text-2xl sm:text-3xl text-white">
              Ready to explore the complete beverages list?
            </h3>
            <p className="mt-2 text-sm text-mercury-ui-text-secondary">
              Browse our full 100% zero-proof collection of hand-churned lassi,
              botanical coolers, Karak Doodh Patti, and Kashmiri Chai.
            </p>
            <Link
              href={beverages.drinksMenuHref || "/page/drinks-menu"}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-8 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
            >
              {beverages.drinksMenuLabel || "View full drinks menu PDF"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
