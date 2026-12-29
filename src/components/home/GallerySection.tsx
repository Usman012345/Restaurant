"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GallerySectionConfig } from "@/types/site";

export function GallerySection({ config }: { config: GallerySectionConfig }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const total = config.photos.length;

  const close = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + total) % total
    );
  }, [total]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % total));
  }, [total]);

  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowLeft") showPrev();
      else if (event.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, showPrev, showNext]);

  const activePhoto =
    activeIndex !== null ? config.photos[activeIndex] ?? null : null;

  return (
    <section className="py-16 md:py-24 bg-mercury-ui-primary">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <h2 className="title-3xl md:title-4xl text-white mb-8 md:mb-10">
          {config.heading}
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5">
          {config.photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View photo: ${photo.alt}`}
              className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-mercury-ui-tertiary text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-mercury-ui-brand-primary"
            >
              <img
                src={photo.url}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo lightbox"
          onClick={close}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm animate-silk-dialog-enter"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous photo"
                className="absolute left-3 md:left-6 top-1/2 z-10 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next photo"
                className="absolute right-3 md:right-6 top-1/2 z-10 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] max-w-4xl flex-col items-center"
          >
            <img
              src={activePhoto.url}
              alt={activePhoto.alt}
              className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 flex flex-col items-center gap-1.5 text-center px-4">
              <p className="max-w-2xl text-sm text-mercury-ui-text-secondary">
                {activePhoto.alt}
              </p>
              <span className="text-xs font-medium text-mercury-ui-text-placeholder">
                {activeIndex + 1} / {total}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
