import type { Metadata } from "next";
import Link from "next/link";
import { Quote, Sparkles } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.pages.story.title} | ${site.brand.name}`,
    description: site.pages.story.subtitle,
  };
}

export default async function StoryPage() {
  const site = await getSiteConfig();
  const { story } = site.pages;
  const branchNames = Object.values(site.locations)
    .map((l) => l.shortName)
    .join(" & ");
  const defaultLoc =
    site.homepage.ourLocations.defaultLocation ??
    TEMPLATE_CONFIG.regional.defaultLocationSlug;

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Hero */}
      <section className="relative flex min-h-[60vh] items-end overflow-hidden border-b border-white/10">
        <img
          src={story.heroImageUrl}
          alt={`${site.brand.name} dining room`}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-radial-scrim absolute inset-0" />
        <div className="relative z-10 mx-auto w-full max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <p className="text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            Est. {site.brand.establishedYear} · {branchNames}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            {story.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            {story.subtitle}
          </p>
        </div>
      </section>

      {/* Chapters I–IV */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24 space-y-20">
        {story.chapters.map((chapter, idx) => {
          const imageFirst = idx % 2 === 1;
          return (
            <article
              key={chapter.id}
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
            >
              <div
                className={`lg:col-span-6 ${
                  imageFirst ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-mercury-ui-brand-primary/40 bg-mercury-ui-tertiary px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                  <span>Chapter {chapter.roman}</span>
                </div>
                <h2 className="mt-4 font-display text-3xl sm:text-4xl text-white">
                  {chapter.title}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-mercury-ui-text-secondary">
                  {chapter.body}
                </p>
              </div>

              <div
                className={`lg:col-span-6 ${
                  imageFirst ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary shadow-2xl">
                  <img
                    src={chapter.imageUrl}
                    alt={chapter.imageAlt}
                    loading={idx === 0 ? "eager" : "lazy"}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Founder Quote */}
      <section className="border-y border-white/10 bg-mercury-ui-tertiary">
        <div className="mx-auto max-w-4xl px-5 py-16 text-center sm:px-8 md:py-20">
          <Quote className="mx-auto h-9 w-9 text-mercury-ui-brand-primary/80" />
          <blockquote className="mt-6 font-display text-2xl sm:text-4xl leading-snug text-white">
            &ldquo;{story.quote.text}&rdquo;
          </blockquote>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            {story.quote.author}
          </p>
          <p className="mt-1 text-xs text-mercury-ui-text-placeholder">{story.quote.role}</p>
        </div>
      </section>

      {/* Culinary Philosophy (4 Cards) */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            Craft &amp; Hospitality
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl text-white">
            {story.philosophyHeading}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {story.philosophyItems.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7 flex flex-col justify-between"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-mercury-ui-brand-primary/40 bg-mercury-ui-brand-primary/10 text-sm font-semibold text-mercury-ui-brand-primary">
                  0{idx + 1}
                </span>
                <h3 className="mt-5 font-display text-2xl text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-mercury-ui-text-secondary">
                  {item.description}
                </p>
              </div>
              <div className="mt-6 flex items-center gap-1.5 text-xs text-mercury-ui-brand-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Since {site.brand.establishedYear}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/reservations"
            className="rounded-full bg-mercury-ui-brand-primary px-8 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
          >
            Reserve a table
          </Link>
          <Link
            href={`/menu/${defaultLoc}`}
            className="rounded-full border border-white/20 px-8 py-3.5 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
          >
            Order online
          </Link>
        </div>
      </section>
    </main>
  );
}
