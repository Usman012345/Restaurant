"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, MapPin } from "lucide-react";
import type {
  ConnectSectionConfig,
  FindYourWayConfig,
  FullBleedBannerConfig,
  GoldBannerConfig,
  HighlightsSectionConfig,
  PhotoStripConfig,
  SplitSectionConfig,
} from "@/types/site";

export function FullBleedBanner({
  config,
  align = "center",
}: {
  config: FullBleedBannerConfig;
  align?: "left" | "center";
}) {
  const isCentered = align === "center";

  return (
    <section
      id={config.id}
      className="relative flex min-h-[440px] w-full items-center overflow-hidden bg-black py-20 md:min-h-[540px] md:py-28"
    >
      <img
        src={config.imageUrl}
        alt={config.imageAlt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80"
      />

      <div className="relative z-10 mx-auto w-full max-w-section-content px-4 md:px-8">
        <div
          className={
            isCentered ? "mx-auto max-w-3xl text-center" : "max-w-2xl text-left"
          }
        >
          <h2 className="title-3xl md:title-4xl text-white">{config.heading}</h2>
          <p className="mt-5 text-base leading-relaxed text-mercury-ui-text-secondary md:text-lg whitespace-pre-line">
            {config.body}
          </p>
          <div className="mt-8">
            <Link
              href={config.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary shadow-lg hover:bg-mercury-ui-brand-light transition-colors md:text-base"
            >
              <span>{config.ctaLabel}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SplitSection({ config }: { config: SplitSectionConfig }) {
  const imageFirst = config.imagePosition === "left";

  return (
    <section id={config.id} className="bg-mercury-ui-primary py-16 md:py-24">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div
            className={[
              "overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary",
              imageFirst ? "lg:order-1" : "lg:order-2",
            ].join(" ")}
          >
            <img
              src={config.imageUrl}
              alt={config.imageAlt}
              loading="lazy"
              className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>

          <div className={imageFirst ? "lg:order-2" : "lg:order-1"}>
            <h2 className="title-3xl md:title-4xl text-white">
              {config.heading}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-mercury-ui-text-secondary md:text-lg">
              {config.body}
            </p>
            <div className="mt-8">
              <Link
                href={config.ctaHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary hover:bg-mercury-ui-brand-light transition-colors md:text-base"
              >
                <span>{config.ctaLabel}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GoldBanner({ config }: { config: GoldBannerConfig }) {
  return (
    <section
      id={config.id}
      className="bg-mercury-ui-brand-primary py-16 text-mercury-ui-brand-accessible-over-primary md:py-24"
    >
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="title-3xl md:title-4xl text-mercury-ui-brand-accessible-over-primary">
            {config.heading}
          </h2>
          <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-mercury-ui-brand-accessible-over-primary/90 md:text-lg">
            {config.body}
          </p>
          <div className="mt-8">
            <Link
              href={config.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A1A] px-7 py-3.5 text-sm font-semibold text-white hover:bg-black transition-colors md:text-base"
            >
              <span>{config.ctaLabel}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PhotoStrip({ config }: { config: PhotoStripConfig }) {
  return (
    <section
      id={config.id}
      className="bg-mercury-ui-primary py-10 md:py-14"
    >
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6">
          {config.images.map((img, idx) => (
            <div
              key={`${config.id}-${idx}`}
              className="group aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-mercury-ui-tertiary sm:aspect-square"
            >
              <img
                src={img.url}
                alt={img.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HighlightsSection({
  config,
}: {
  config: HighlightsSectionConfig;
}) {
  return (
    <section className="bg-mercury-ui-primary py-14 md:py-20">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        {config.heading && (
          <h2 className="title-3xl md:title-4xl text-white mb-8 md:mb-10">
            {config.heading}
          </h2>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {config.cards.map((card) => (
            <article
              key={card.id}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-mercury-ui-tertiary"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-black">
                <img
                  src={card.imageUrl}
                  alt={card.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6">
                <h3 className="title-xl text-white">{card.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-mercury-ui-text-secondary">
                  {card.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FindYourWaySection({
  config,
}: {
  config: FindYourWayConfig;
}) {
  return (
    <section className="bg-mercury-ui-primary py-14 md:py-20">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <h2 className="title-2xl md:title-3xl text-white text-center mb-8 md:mb-10">
          {config.heading}
        </h2>

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2">
          {config.addresses.map((item) => (
            <Link
              key={item.locationSlug}
              href={item.href}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-mercury-ui-tertiary p-6 hover:border-mercury-ui-brand-primary transition-colors"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mercury-ui-brand-primary/15 text-mercury-ui-brand-primary">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="title-xl text-white group-hover:text-mercury-ui-brand-primary transition-colors">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-sm text-mercury-ui-text-secondary">
                    {item.address}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-mercury-ui-text-secondary group-hover:translate-x-0.5 group-hover:text-mercury-ui-brand-primary transition-all" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function PlatformIcon({ platform }: { platform: "instagram" | "facebook" }) {
  if (platform === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
        <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.7 22.7 0 0 0 14.31 4c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.15 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
    </svg>
  );
}

export function ConnectSection({ config }: { config: ConnectSectionConfig }) {
  return (
    <section className="bg-mercury-ui-primary py-14 md:py-20">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="title-2xl md:title-3xl text-white text-center mb-8 md:mb-10">
            {config.heading}
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {config.cards.map((card) => (
              <a
                key={card.id}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-mercury-ui-tertiary p-6 hover:border-mercury-ui-brand-primary transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-mercury-ui-brand-primary">
                    <PlatformIcon platform={card.platform} />
                  </span>
                  <div>
                    <p className="title-xl text-white group-hover:text-mercury-ui-brand-primary transition-colors">
                      {card.label}
                    </p>
                    <p className="text-sm text-mercury-ui-text-secondary">
                      {card.handle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-mercury-ui-text-secondary group-hover:text-mercury-ui-brand-primary transition-colors" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
