"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import type { LocationSlug, MenuItem } from "@/types/site";
import {
  formatMenuPrice,
  getItemName,
  isItemAvailable,
} from "@/components/menu/menu-utils";

interface MostOrderedRailProps {
  items: MenuItem[];
  location: LocationSlug;
  brandName?: string;
  locationShortName?: string;
  onSelect: (item: MenuItem) => void;
}

export function MostOrderedRail({
  items,
  location,
  brandName = "Shahi Darbar",
  locationShortName,
  onSelect,
}: MostOrderedRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons, items, location]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(260, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  if (items.length === 0) return null;

  return (
    <section
      id="category-most-ordered"
      aria-labelledby="most-ordered-heading"
      className="scroll-mt-28 pb-8"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2
            id="most-ordered-heading"
            className="text-xl font-bold tracking-tight text-[#0D0D0D] sm:text-2xl"
          >
            Most ordered
          </h2>
          <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
            Guest favorites at {brandName} {locationShortName ?? location}
          </p>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount("left")}
            disabled={!canScrollLeft}
            aria-label="Scroll most ordered left"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-[#0D0D0D] transition hover:bg-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount("right")}
            disabled={!canScrollRight}
            aria-label="Scroll most ordered right"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-[#0D0D0D] transition hover:bg-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className="no-scrollbar -mx-1 flex gap-3.5 overflow-x-auto px-1 pb-2 snap-x snap-mandatory"
      >
        {items.map((item) => {
          const name = getItemName(item, location);
          const priceLabel = formatMenuPrice(item, location);
          const available = isItemAvailable(item, location);

          return (
            <button
              key={item.id}
              type="button"
              disabled={!available}
              onClick={() => onSelect(item)}
              className={`group flex w-[184px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border text-left transition sm:w-[205px] ${
                available
                  ? "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
                  : "cursor-not-allowed border-gray-200 bg-[#F3F4F6] opacity-70"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6]">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={name}
                    loading="lazy"
                    className={`h-full w-full object-cover transition duration-300 ${
                      available ? "group-hover:scale-105" : "grayscale"
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                    No photo
                  </div>
                )}

                {!available ? (
                  <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                    Sold out
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute right-2 bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0D0D0D] shadow-md transition group-hover:bg-mercury-ui-brand-primary group-hover:text-mercury-ui-brand-accessible-over-primary"
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-3">
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#0D0D0D] group-hover:text-mercury-ui-brand-dark transition-colors">
                  {name}
                </h3>
                <p className="mt-1.5 text-xs font-semibold text-gray-700">
                  {priceLabel}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
