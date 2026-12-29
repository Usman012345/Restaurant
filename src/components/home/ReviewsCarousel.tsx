"use client";

import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { GuestReview, ReviewsSectionConfig } from "@/types/site";

function ReviewCard({ review }: { review: GuestReview }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.text.length > 190;

  return (
    <article className="flex w-full shrink-0 snap-start flex-col justify-between rounded-2xl border border-white/10 bg-mercury-ui-primary p-6 md:w-[calc(50%-12px)] md:p-8 lg:w-[calc(33.333%-16px)]">
      <div>
        <div
          className="mb-4 flex items-center gap-1"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={[
                "h-4 w-4",
                i < review.rating
                  ? "fill-mercury-ui-brand-primary text-mercury-ui-brand-primary"
                  : "text-white/20",
              ].join(" ")}
            />
          ))}
        </div>

        <p
          className={[
            "text-sm leading-relaxed text-mercury-ui-text-secondary md:text-base",
            !expanded && isLong ? "line-clamp-4" : "",
          ].join(" ")}
        >
          “{review.text}”
        </p>

        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-2.5 text-xs font-semibold text-mercury-ui-brand-primary hover:text-mercury-ui-brand-light transition-colors"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
        <div>
          <span className="block font-display text-lg text-white">
            {review.author}
          </span>
          {review.dateLabel && (
            <span className="block text-xs text-mercury-ui-text-placeholder">
              {review.dateLabel}
            </span>
          )}
        </div>
        {review.locationSlug && (
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-mercury-ui-text-secondary">
            {review.locationSlug}
          </span>
        )}
      </div>
    </article>
  );
}

export function ReviewsCarousel({ config }: { config: ReviewsSectionConfig }) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-[1920px] bg-mercury-ui-secondary py-16 md:py-24">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <div className="mb-8 flex items-center justify-between gap-4 md:mb-10">
          <h2 className="title-3xl md:title-4xl text-white">
            {config.heading}
          </h2>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous reviews"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-mercury-ui-primary/70 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Next reviews"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-mercury-ui-primary/70 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto no-scrollbar scroll-smooth pb-2"
        >
          {config.reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}
