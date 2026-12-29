import type { Metadata } from "next";
import Link from "next/link";
import { Award, ExternalLink, Star } from "lucide-react";
import { LightboxGallery } from "@/components/gallery/LightboxGallery";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.pages.press.title} | ${site.brand.name}`,
    description: site.pages.press.subtitle,
  };
}

export default async function PressRecognitionPage() {
  const site = await getSiteConfig();
  const { press } = site.pages;
  const reviews = site.homepage.reviews.reviews;

  const editorialImages = press.images.slice(0, 3);
  const diningRoomGallery = press.images.slice(3, 9);

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Header */}
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            <Award className="h-4 w-4" />
            Awards, Features &amp; Guest Praise
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            {press.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            {press.subtitle}
          </p>
        </div>
      </section>

      {/* Featured Press Article Card */}
      <section className="mx-auto max-w-section-content px-5 py-14 sm:px-8">
        <div className="rounded-3xl border border-mercury-ui-brand-primary/40 bg-gradient-to-br from-mercury-ui-tertiary to-[#121212] p-8 sm:p-12 shadow-2xl">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-mercury-ui-brand-primary/50 bg-mercury-ui-brand-primary/15 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                Featured in {press.featuredArticle.publication}
              </span>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl text-white">
                {press.featuredArticle.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-mercury-ui-text-secondary">
                {press.featuredArticle.summary}
              </p>
            </div>

            <div className="shrink-0">
              <a
                href={press.featuredArticle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-7 py-4 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
              >
                {press.featuredArticle.ctaLabel}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Editorial Photos */}
      {editorialImages.length > 0 && (
        <section className="mx-auto max-w-section-content px-5 pb-14 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {editorialImages.map((img, i) => (
              <div
                key={`${img.url}-${i}`}
                className="overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary"
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Guest Praise */}
      <section className="border-y border-white/10 bg-mercury-ui-tertiary/50">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              Guest Praise
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">
              {site.homepage.reviews.heading}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-mercury-ui-brand-primary">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-mercury-ui-brand-primary text-mercury-ui-brand-primary"
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-mercury-ui-text-secondary">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="font-semibold text-white">{rev.author}</span>
                  {rev.locationSlug && (
                    <span className="uppercase tracking-wider text-mercury-ui-brand-primary">
                      {site.locations[rev.locationSlug]?.shortName}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6-Photo Dining Room Gallery */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-20">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              Inside {site.brand.name}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">
              Dining Room &amp; Culinary Gallery
            </h2>
          </div>
          <Link
            href="/reservations"
            className="text-sm font-medium text-mercury-ui-brand-primary hover:underline"
          >
            Reserve your table →
          </Link>
        </div>

        <LightboxGallery
          images={
            diningRoomGallery.length > 0 ? diningRoomGallery : press.images
          }
          columns={3}
        />
      </section>
    </main>
  );
}
