"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
} from "lucide-react";
import { LOCATION_SLUGS } from "@/config/site.config";
import { getStoreDateParts } from "@/lib/format";
import type {
  DayOfWeek,
  LocationConfig,
  LocationSchedule,
  LocationSlug,
  LocationsSectionConfig,
} from "@/types/site";

type HoursTab = keyof LocationSchedule;

function getTodayDayName(): DayOfWeek {
  return getStoreDateParts().dayName;
}

function LocationCard({
  location,
  cardRef,
}: {
  location: LocationConfig;
  cardRef?: (el: HTMLElement | null) => void;
}) {
  const [hoursOpen, setHoursOpen] = useState(false);
  const [hoursTab, setHoursTab] = useState<HoursTab>("store");

  const todayName = useMemo(() => getTodayDayName(), []);
  const todayStoreHours = useMemo(
    () =>
      location.hours.store.find((h) => h.day === todayName) ??
      location.hours.store[0],
    [location.hours.store, todayName]
  );

  const activeRows = location.hours[hoursTab];

  return (
    <article
      ref={cardRef}
      className="flex w-full shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary lg:w-[calc(50%-12px)]"
    >
      {/* Static Map Header */}
      <a
        href={location.googleMapsSearchUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${location.name} in Google Maps`}
        className="group relative block h-56 w-full overflow-hidden bg-black sm:h-64"
      >
        <img
          src={location.staticMapUrl}
          alt={`Map showing ${location.address}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm border border-white/15">
          <span>Open in Maps</span>
          <ExternalLink className="h-3.5 w-3.5 text-mercury-ui-brand-primary" />
        </span>
      </a>

      {/* Details Body */}
      <div className="flex flex-1 flex-col justify-between p-6 md:p-8">
        <div>
          <h3 className="title-xl md:title-2xl text-white">{location.name}</h3>

          <div className="mt-4 space-y-2.5 text-sm text-mercury-ui-text-secondary">
            <a
              href={location.googleMapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 hover:text-mercury-ui-brand-primary transition-colors"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
              <span>{location.address}</span>
            </a>

            <a
              href={`tel:${location.phone.replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-2.5 hover:text-mercury-ui-brand-primary transition-colors"
            >
              <Phone className="h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
              <span>{location.phone}</span>
            </a>
          </div>

          {/* Today's Hours & Toggle */}
          <div className="mt-5 rounded-2xl border border-white/10 bg-mercury-ui-primary/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-mercury-ui-brand-primary" />
                <span className="font-medium text-white">Today:</span>
                <span className="text-mercury-ui-text-secondary">
                  {todayStoreHours?.displayText ?? "See hours"}
                </span>
              </div>

              <button
                type="button"
                aria-expanded={hoursOpen}
                onClick={() => setHoursOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-mercury-ui-brand-primary hover:text-mercury-ui-brand-light transition-colors"
              >
                <span>{hoursOpen ? "Hide hours" : "See hours"}</span>
                <ChevronDown
                  className={[
                    "h-3.5 w-3.5 transition-transform duration-200",
                    hoursOpen ? "rotate-180" : "",
                  ].join(" ")}
                />
              </button>
            </div>

            {hoursOpen && (
              <div className="mt-4 border-t border-white/10 pt-4">
                <div
                  role="tablist"
                  aria-label={`${location.shortName} hours schedule`}
                  className="mb-3 inline-flex rounded-full border border-white/10 bg-white/5 p-1"
                >
                  {(["store", "pickup", "delivery"] as HoursTab[]).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={hoursTab === tab}
                      onClick={() => setHoursTab(tab)}
                      className={[
                        "rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors",
                        hoursTab === tab
                          ? "bg-mercury-ui-brand-primary text-mercury-ui-brand-accessible-over-primary font-semibold"
                          : "text-mercury-ui-text-secondary hover:text-white",
                      ].join(" ")}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <ul className="space-y-1.5 text-xs">
                  {activeRows.map((row) => {
                    const isToday = row.day === todayName;
                    return (
                      <li
                        key={row.day}
                        className={[
                          "flex items-center justify-between rounded-lg px-2 py-1",
                          isToday
                            ? "bg-white/10 font-semibold text-white"
                            : "text-mercury-ui-text-secondary",
                        ].join(" ")}
                      >
                        <span>{row.day}</span>
                        <span>{row.displayText}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={location.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
          >
            <span>Get directions</span>
          </a>

          <Link
            href={`/menu/${location.slug}?dialogState=orderDetails`}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-mercury-ui-brand-primary px-5 py-2.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary hover:bg-mercury-ui-brand-light transition-colors"
          >
            <span>Order online</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function LocationsSection({
  config,
  locations,
}: {
  config: LocationsSectionConfig;
  locations: Record<LocationSlug, LocationConfig>;
}) {
  const orderedSlugs: LocationSlug[] = [
    config.defaultLocation,
    ...LOCATION_SLUGS.filter((slug) => slug !== config.defaultLocation),
  ];

  const [activeSlug, setActiveSlug] = useState<LocationSlug>(
    config.defaultLocation
  );
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Partial<Record<LocationSlug, HTMLElement | null>>>({});

  const selectLocation = (slug: LocationSlug) => {
    setActiveSlug(slug);
    const card = cardRefs.current[slug];
    if (card && trackRef.current) {
      trackRef.current.scrollTo({
        left: card.offsetLeft - trackRef.current.offsetLeft,
        behavior: "smooth",
      });
    }
  };

  const stepLocation = (direction: -1 | 1) => {
    const idx = orderedSlugs.indexOf(activeSlug);
    const nextIdx = (idx + direction + orderedSlugs.length) % orderedSlugs.length;
    selectLocation(orderedSlugs[nextIdx]);
  };

  return (
    <section className="border-t border-white/10 bg-mercury-ui-primary py-16 md:py-24">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        {/* Header + Interactive Pills + Arrows */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between md:mb-10">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="title-3xl md:title-4xl text-white">
              {config.heading}
            </h2>

            <div className="inline-flex rounded-full border border-white/15 bg-mercury-ui-tertiary p-1">
              {orderedSlugs.map((slug) => {
                const loc = locations[slug];
                const active = activeSlug === slug;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => selectLocation(slug)}
                    className={[
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
                      active
                        ? "bg-mercury-ui-brand-primary text-mercury-ui-brand-accessible-over-primary"
                        : "text-mercury-ui-text-secondary hover:text-white",
                    ].join(" ")}
                  >
                    {loc.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => stepLocation(-1)}
              aria-label="Previous location"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => stepLocation(1)}
              aria-label="Next location"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scroll-Snap Cards */}
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto no-scrollbar scroll-smooth"
        >
          {orderedSlugs.map((slug) => (
            <LocationCard
              key={slug}
              location={locations[slug]}
              cardRef={(el) => {
                cardRefs.current[slug] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
