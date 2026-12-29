"use client";

import React from "react";
import { Plus } from "lucide-react";
import type { LocationSlug, MenuItem } from "@/types/site";
import {
  formatMenuPrice,
  getItemName,
  isItemAvailable,
} from "@/components/menu/menu-utils";

interface MenuItemCardProps {
  item: MenuItem;
  location: LocationSlug;
  onSelect: (item: MenuItem) => void;
}

export function MenuItemCard({ item, location, onSelect }: MenuItemCardProps) {
  const name = getItemName(item, location);
  const priceLabel = formatMenuPrice(item, location);
  const available = isItemAvailable(item, location);
  const hasImage = Boolean(item.imageUrl && item.imageUrl.trim().length > 0);

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      disabled={!available}
      className={`group relative flex w-full items-stretch justify-between gap-4 rounded-xl border p-4 text-left transition ${
        available
          ? "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md active:scale-[0.995]"
          : "cursor-not-allowed border-gray-200 bg-[#F3F4F6]/70 opacity-70"
      }`}
    >
      {/* Left Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-semibold leading-snug text-[#0D0D0D] group-hover:text-mercury-ui-brand-dark transition-colors">
              {name}
            </h3>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-[#0D0D0D]">
              {priceLabel}
            </span>
            {!available && (
              <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                Sold out
              </span>
            )}
            {item.dietaryTags && item.dietaryTags.length > 0 && (
              <span className="text-[11px] font-medium text-gray-500">
                · {item.dietaryTags.slice(0, 2).join(" · ")}
              </span>
            )}
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
            {item.description}
          </p>
        </div>

        {!hasImage && available && (
          <div className="mt-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F6] px-2.5 py-1 text-xs font-medium text-[#0D0D0D] group-hover:bg-mercury-ui-brand-primary group-hover:text-mercury-ui-brand-accessible-over-primary transition-colors">
              <Plus className="h-3.5 w-3.5" />
              Add
            </span>
          </div>
        )}
      </div>

      {/* Right Square Image (gracefully omitted when imageUrl is empty, e.g. Kids Meals) */}
      {hasImage && (
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[#F3F4F6] sm:h-28 sm:w-28">
          <img
            src={item.imageUrl}
            alt={name}
            loading="lazy"
            className={`h-full w-full object-cover transition duration-300 ${
              available ? "group-hover:scale-105" : "grayscale"
            }`}
          />
          {available && (
            <span
              aria-hidden="true"
              className="absolute right-1.5 bottom-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#0D0D0D] shadow-md transition group-hover:bg-mercury-ui-brand-primary group-hover:text-mercury-ui-brand-accessible-over-primary"
            >
              <Plus className="h-4 w-4" />
            </span>
          )}
        </div>
      )}
    </button>
  );
}
