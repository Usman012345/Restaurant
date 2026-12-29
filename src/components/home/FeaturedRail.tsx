"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FeaturedRailConfig } from "@/types/site";

export function FeaturedRail({ config }: { config: FeaturedRailConfig }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateEdgeFades = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateEdgeFades();
    const el = trackRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(updateEdgeFades);
    resizeObserver.observe(el);
    return () => resizeObserver.disconnect();
  }, [updateEdgeFades, config.items.length]);

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <section className="py-12 md:py-16 bg-mercury-ui-primary">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="title-2xl md:title-3xl text-white">
            {config.heading}
          </h2>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll featured dishes left"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                disabled={!canScrollRight}
                aria-label="Scroll featured dishes right"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <Link
              href={config.ctaHref}
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors sm:text-sm"
            >
              <span>{config.ctaLabel}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Horizontal Scroll Rail with Edge Fades */}
        <div className="featured-rail">
          <div
            aria-hidden="true"
            className={[
              "pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 transition-opacity duration-200 featured-rail-fade-left",
              canScrollLeft
                ? "opacity-100 featured-rail-fade-left-visible"
                : "opacity-0",
            ].join(" ")}
          />
          <div
            aria-hidden="true"
            className={[
              "pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-20 transition-opacity duration-200 featured-rail-fade-right",
              canScrollRight ? "opacity-100" : "opacity-0 featured-rail-fade-right-hidden",
            ].join(" ")}
          />

          <div
            ref={trackRef}
            onScroll={updateEdgeFades}
            className="flex gap-4 md:gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-2"
          >
            {config.items.map((dish) => (
              <Link
                key={dish.id}
                href={dish.href}
                className="group w-[176px] sm:w-[210px] md:w-[232px] shrink-0 focus:outline-none"
              >
                <div className="aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-mercury-ui-tertiary">
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <p className="mt-3 text-sm font-medium text-mercury-ui-text-primary group-hover:text-mercury-ui-brand-primary transition-colors md:text-base line-clamp-2">
                  {dish.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
