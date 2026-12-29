import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, UtensilsCrossed } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { CateringForm } from "@/components/forms/CateringForm";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.pages.catering.heroTitle} | ${site.brand.name}`,
    description: site.pages.catering.heroSubtitle,
  };
}

export default async function CateringPage() {
  const site = await getSiteConfig();
  const { catering } = site.pages;
  const goldBanner = site.homepage.cateringGoldBanner;
  const defaultLoc =
    site.homepage.ourLocations.defaultLocation ??
    TEMPLATE_CONFIG.regional.defaultLocationSlug;

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Hero */}
      <section className="relative flex min-h-[58vh] items-end overflow-hidden border-b border-white/10">
        <img
          src={catering.heroImageUrl}
          alt={catering.heroTitle}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-radial-scrim absolute inset-0" />
        <div className="relative z-10 mx-auto w-full max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <p className="text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            Full-Service Lahori Event Catering
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            {catering.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            {catering.heroSubtitle}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#catering-inquiry-form"
              className="rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
            >
              Request catering quote
            </a>
            <Link
              href={`/menu/${defaultLoc}`}
              className="rounded-full border border-white/25 bg-black/40 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:border-mercury-ui-brand-primary"
            >
              Browse family platters
            </Link>
          </div>
        </div>
      </section>

      {/* Intro + Extra Images */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              Weddings · Corporate · Celebrations
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-white">
              {catering.introHeading}
            </h2>
            <p className="text-base leading-relaxed text-mercury-ui-text-secondary">
              {catering.introBody}
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {catering.extraImages.map((img, i) => (
              <div
                key={`${img.url}-${i}`}
                className="overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary"
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gold Banner */}
      <section className="bg-mercury-ui-brand-primary text-mercury-ui-brand-accessible-over-primary">
        <div className="mx-auto max-w-section-content px-5 py-14 sm:px-8 md:py-16">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-mercury-ui-brand-accessible-over-primary/75">
                {TEMPLATE_CONFIG.regional.cityRegionLabel} Event Catering
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-5xl text-mercury-ui-brand-accessible-over-primary">
                {goldBanner.heading}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm sm:text-base text-mercury-ui-brand-accessible-over-primary/90">
                {goldBanner.body}
              </p>
            </div>
            <a
              href="#catering-inquiry-form"
              className="shrink-0 rounded-full bg-mercury-ui-tertiary px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-black"
            >
              Start Your Request
            </a>
          </div>
        </div>
      </section>

      {/* 4 Service Cards */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            Tailored Service Styles
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">
            How we serve your guests
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {catering.serviceCards.map((card) => (
            <div
              key={card.id}
              className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mercury-ui-brand-primary/15 text-mercury-ui-brand-primary">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-2xl text-white">
                {card.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-mercury-ui-text-secondary">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Highlight Cards */}
      <section className="border-y border-white/10 bg-mercury-ui-tertiary/50">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            <Sparkles className="h-4 w-4" />
            Why Hosts Choose {site.brand.name}
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {catering.highlightCards.map((card) => (
              <div
                key={card.id}
                className="overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={card.imageUrl}
                    alt={card.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-2xl text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-mercury-ui-text-secondary">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <section
        id="catering-inquiry-form"
        className="mx-auto max-w-4xl px-5 py-16 sm:px-8 md:py-24"
      >
        <CateringForm catering={catering} locations={site.locations} />
      </section>
    </main>
  );
}
