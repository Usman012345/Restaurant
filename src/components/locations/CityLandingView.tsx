import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Phone,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import type { LocationSlug, SiteConfig } from "@/types/site";

interface CityLandingViewProps {
  site: SiteConfig;
  slug: LocationSlug;
}

export function CityLandingView({ site, slug }: CityLandingViewProps) {
  const loc = site.locations[slug];
  const cityPage = site.pages.cityPages[slug];
  const otherSlug: LocationSlug =
    LOCATION_SLUGS.find((candidate) => candidate !== slug) ?? slug;
  const otherLoc = site.locations[otherSlug];
  const attractions = TEMPLATE_CONFIG.cityAttractions[slug] ?? [];
  const cityReviews = site.homepage.reviews.reviews.filter(
    (r) => !r.locationSlug || r.locationSlug === slug
  );
  const displayReviews =
    cityReviews.length > 0 ? cityReviews : site.homepage.reviews.reviews.slice(0, 2);

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Hero */}
      <section className="relative flex min-h-[58vh] items-end overflow-hidden border-b border-white/10">
        <img
          src={cityPage.heroImageUrl || loc.photoUrl}
          alt={cityPage.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-radial-scrim absolute inset-0" />
        <div className="relative z-10 mx-auto w-full max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <p className="text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            {loc.shortName}, {TEMPLATE_CONFIG.regional.cityRegionLabel} · Est.{" "}
            {site.brand.establishedYear}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            {cityPage.title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-mercury-ui-brand-primary">
            {cityPage.subtitle}
          </p>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-mercury-ui-text-secondary">
            {cityPage.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/menu/${slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
            >
              <UtensilsCrossed className="h-4 w-4" />
              View the menu
            </Link>
            <Link
              href="/reservations"
              className="rounded-full border border-white/25 bg-black/40 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:border-mercury-ui-brand-primary"
            >
              Reserve a table
            </Link>
            <a
              href={loc.cidUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 py-3.5 text-sm font-medium text-mercury-ui-text-secondary backdrop-blur-sm transition hover:border-mercury-ui-brand-primary hover:text-white"
            >
              Google Maps
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Highlights + Location & Map Card */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                What Makes {loc.shortName} Special
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">
                Authentic Lahori Mughlai &amp; Karahi dining in {loc.shortName}
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {cityPage.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-mercury-ui-tertiary p-4 text-sm text-mercury-ui-text-secondary"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nearby Attractions */}
            <div>
              <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                <Compass className="h-4 w-4" />
                Nearby {loc.shortName} Landmarks
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl text-white">
                Minutes from local favorites
              </h3>
              <div className="mt-5 space-y-4">
                {attractions.map((attr) => (
                  <div
                    key={attr.name}
                    className="rounded-2xl border border-white/10 bg-mercury-ui-tertiary p-5"
                  >
                    <h4 className="font-display text-xl text-white">
                      {attr.name}
                    </h4>
                    <p className="mt-1.5 text-sm text-mercury-ui-text-secondary">
                      {attr.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Map, Contact, Hours */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary shadow-2xl">
              <a
                href={loc.cidUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block relative group"
              >
                <img
                  src={loc.staticMapUrl}
                  alt={`Map to ${loc.name}`}
                  className="aspect-[3/2] w-full object-cover"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/80 px-3.5 py-1.5 text-xs font-medium text-mercury-ui-brand-primary backdrop-blur-sm">
                  Open in Google Maps
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>

              <div className="p-6 space-y-5">
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                    <div>
                      <p className="font-medium text-white">{loc.address}</p>
                      <div className="mt-1 flex flex-wrap gap-3 text-xs">
                        <a
                          href={loc.directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-mercury-ui-brand-primary hover:underline"
                        >
                          Directions →
                        </a>
                        <a
                          href={loc.cidUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-mercury-ui-text-placeholder hover:text-white"
                        >
                          Google Place Profile →
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={`tel:${loc.phone.replace(/[^\d+]/g, "")}`}
                        className="font-medium text-white hover:text-mercury-ui-brand-primary"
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
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mercury-ui-brand-primary">
                    <Clock className="h-3.5 w-3.5" />
                    Dining Room &amp; Online Ordering Hours
                  </p>
                  <div className="space-y-1.5 text-xs">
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
                  <p className="mt-3 text-[11px] text-mercury-ui-text-placeholder">
                    Estimated prep: ~{loc.estimatedPrepMinutes} mins · Delivery
                    within {loc.deliveryRadiusKm}{" "}
                    {TEMPLATE_CONFIG.regional.distanceUnit}.
                  </p>
                </div>

                <div className="pt-2 flex flex-col gap-2.5">
                  <Link
                    href={`/menu/${slug}`}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
                  >
                    View the menu
                  </Link>
                  <Link
                    href={`/${otherSlug}`}
                    className="text-center text-xs text-mercury-ui-text-placeholder hover:text-mercury-ui-brand-primary"
                  >
                    Also visit {otherLoc.name} →
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Local Guest Reviews */}
      <section className="border-t border-white/10 bg-mercury-ui-tertiary/40">
        <div className="mx-auto max-w-section-content px-5 py-14 sm:px-8 md:py-20">
          <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            Guest Favorites
          </p>
          <h2 className="mt-2 font-display text-3xl text-white">
            {site.homepage.reviews.heading}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {displayReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7"
              >
                <div className="flex items-center gap-1 text-mercury-ui-brand-primary">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-mercury-ui-brand-primary text-mercury-ui-brand-primary"
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-mercury-ui-text-secondary">
                  &ldquo;{rev.text}&rdquo;
                </p>
                <p className="mt-4 text-xs font-semibold text-white">
                  {rev.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
