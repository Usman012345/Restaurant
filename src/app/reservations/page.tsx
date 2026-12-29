import type { Metadata } from "next";
import { Clock, MapPin, Phone } from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import { ReservationForm } from "@/components/forms/ReservationForm";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  const branchNames = Object.values(site.locations)
    .map((l) => l.shortName)
    .join(" or ");
  return {
    title: `Reservations | ${site.brand.name}`,
    description: `Reserve your table at ${site.brand.name} in ${branchNames}, ${TEMPLATE_CONFIG.regional.cityRegionLabel}. Enjoy authentic Lahori karahi, charcoal BBQ, and zero-proof sharbats.`,
  };
}

export default async function ReservationsPage() {
  const site = await getSiteConfig();
  const split = site.homepage.reservationsSplit;
  const defaultLoc =
    site.homepage.ourLocations.defaultLocation ??
    TEMPLATE_CONFIG.regional.defaultLocationSlug;

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Header */}
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
                Dine With Us
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
                {split.heading || "Your table awaits"}
              </h1>
              <p className="mt-4 max-w-xl text-base sm:text-lg text-mercury-ui-text-secondary">
                {split.body}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary">
                <img
                  src={split.imageUrl}
                  alt={split.imageAlt}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form + Location Info */}
      <section className="mx-auto max-w-section-content px-5 py-14 sm:px-8 md:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ReservationForm
              locations={site.locations}
              brand={site.brand}
              defaultLocation={defaultLoc}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            {LOCATION_SLUGS.map((slug) => {
              const loc = site.locations[slug];
              return (
                <div
                  key={slug}
                  className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6"
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                    {loc.shortName}
                  </p>
                  <h2 className="mt-1 font-display text-2xl text-white">
                    {loc.name}
                  </h2>
                  <div className="mt-4 space-y-2.5 text-sm text-mercury-ui-text-secondary">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                      <span>{loc.address}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                      <a
                        href={`tel:${loc.phone.replace(/[^\d+]/g, "")}`}
                        className="hover:text-mercury-ui-brand-primary"
                      >
                        {loc.phone}
                      </a>
                    </p>
                    <div className="flex items-start gap-2.5 pt-2 border-t border-white/10">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                      <div className="w-full space-y-1 text-xs">
                        {loc.hours.store.map((h) => (
                          <div key={h.day} className="flex justify-between">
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
              );
            })}
          </aside>
        </div>
      </section>
    </main>
  );
}
