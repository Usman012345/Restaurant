import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ExternalLink, MapPin, Phone, Utensils } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.pages.ourLocations.title} | ${site.brand.name}`,
    description: site.pages.ourLocations.subtitle,
  };
}

export default async function OurLocationsPage() {
  const site = await getSiteConfig();
  const { ourLocations } = site.pages;

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Header */}
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <p className="text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            {TEMPLATE_CONFIG.regional.cityRegionLabel} · Since {site.brand.establishedYear}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            {ourLocations.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            {ourLocations.subtitle}
          </p>
        </div>
      </section>

      {/* Location Directory Cards */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {ourLocations.cards.map((card) => {
            const loc = site.locations[card.locationSlug];
            return (
              <article
                key={card.locationSlug}
                className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary shadow-2xl"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={card.imageUrl || loc.photoUrl}
                    alt={card.imageAlt}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-mercury-ui-tertiary via-transparent to-transparent" />
                  <span className="absolute left-5 top-5 rounded-full bg-mercury-ui-primary/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-mercury-ui-brand-primary backdrop-blur-md">
                    {loc.shortName}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                  <div>
                    <h2 className="font-display text-3xl text-white">
                      {card.headline}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-mercury-ui-text-secondary">
                      {card.description}
                    </p>

                    <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-mercury-ui-primary p-5 text-sm">
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                        <div>
                          <p className="font-medium text-white">{loc.address}</p>
                          <a
                            href={loc.directionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-0.5 inline-flex items-center gap-1 text-xs text-mercury-ui-brand-primary hover:underline"
                          >
                            Get Directions <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <a
                            href={`tel:${loc.phone.replace(/\D/g, "")}`}
                            className="text-white hover:text-mercury-ui-brand-primary"
                          >
                            {loc.phone}
                          </a>
                          {loc.altPhone && (
                            <span className="text-xs text-mercury-ui-text-placeholder">
                              Alt: {loc.altPhone}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start gap-3 pt-1">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                        <div className="grid w-full grid-cols-1 gap-1 sm:grid-cols-2">
                          {loc.hours.store.map((h) => (
                            <div
                              key={h.day}
                              className="flex justify-between gap-2 text-xs"
                            >
                              <span className="text-mercury-ui-text-placeholder">{h.day}</span>
                              <span
                                className={
                                  h.closed ? "text-mercury-ui-danger" : "text-mercury-ui-text-secondary"
                                }
                              >
                                {h.displayText}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href={`/menu/${loc.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
                    >
                      <Utensils className="h-4 w-4" />
                      Order {loc.shortName} Menu
                    </Link>
                    <Link
                      href={`/${loc.slug}`}
                      className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
                    >
                      {loc.shortName} Details
                    </Link>
                    <Link
                      href="/reservations"
                      className="rounded-full border border-white/10 bg-mercury-ui-primary px-5 py-3 text-sm text-mercury-ui-text-secondary transition hover:border-mercury-ui-brand-primary hover:text-white"
                    >
                      Reserve
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
