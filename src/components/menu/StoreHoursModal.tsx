"use client";

import React, { useState } from "react";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import type { LocationConfig } from "@/types/site";
import { SilkModal } from "@/components/menu/SilkModal";
import { getStoreDateParts } from "@/components/menu/menu-utils";

interface StoreHoursModalProps {
  open: boolean;
  onClose: () => void;
  location: LocationConfig;
  brandName?: string;
}

type ScheduleTab = "store" | "pickup" | "delivery";

export function StoreHoursModal({
  open,
  onClose,
  location,
  brandName = "Shahi Darbar",
}: StoreHoursModalProps) {
  const [activeTab, setActiveTab] = useState<ScheduleTab>("store");
  const [mapError, setMapError] = useState(false);

  const storeToday = getStoreDateParts().dayName;
  const rows = location.hours[activeTab] ?? location.hours.store;

  return (
    <SilkModal
      open={open}
      onClose={onClose}
      title={`${brandName} - ${location.shortName}`}
      maxWidthClass="md:max-w-lg"
    >
      <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
        {/* Static Map Image */}
        <div className="relative h-44 w-full overflow-hidden rounded-xl border border-gray-200 bg-[#F3F4F6]">
          {!mapError && location.staticMapUrl ? (
            <img
              src={location.staticMapUrl}
              alt={`Map of ${brandName} ${location.shortName}`}
              onError={() => setMapError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-500">
              <MapPin className="h-7 w-7 text-[#D49653]" />
              <span className="text-xs font-medium">{location.address}</span>
            </div>
          )}
        </div>

        {/* Contact & Directions */}
        <div className="space-y-2.5 rounded-xl bg-[#F3F4F6] p-4">
          <div className="flex items-start gap-2.5 text-sm text-[#0D0D0D]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D49653]" />
            <span>{location.address}</span>
          </div>

          <div className="flex items-center gap-2.5 text-sm text-[#0D0D0D]">
            <Phone className="h-4 w-4 shrink-0 text-[#D49653]" />
            <a
              href={`tel:${location.phone.replace(/[^\d+]/g, "")}`}
              className="font-medium hover:underline"
            >
              {location.phone}
            </a>
            {location.altPhone && (
              <span className="text-xs text-gray-500">
                / {location.altPhone}
              </span>
            )}
          </div>

          <div className="pt-1">
            <a
              href={location.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-gray-800"
            >
              Get directions
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Store / Pickup / Delivery Weekly Schedule Tabs */}
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#0D0D0D]">
              <Clock className="h-4 w-4 text-[#D49653]" />
              <span>Weekly hours</span>
            </div>

            <div className="inline-flex rounded-lg bg-[#F3F4F6] p-1">
              {(["store", "pickup", "delivery"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${
                    activeTab === tab
                      ? "bg-[#0D0D0D] text-white shadow-xs"
                      : "text-gray-600 hover:text-[#0D0D0D]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-gray-200 rounded-xl border border-gray-200">
            {rows.map((row) => {
              const isToday = row.day === storeToday;
              return (
                <div
                  key={row.day}
                  className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                    isToday ? "bg-[#D49653]/10 font-semibold" : "bg-white"
                  }`}
                >
                  <span className="flex items-center gap-2 text-[#0D0D0D]">
                    {row.day}
                    {isToday && (
                      <span className="rounded-full bg-[#D49653] px-2 py-0.5 text-[10px] font-bold text-[#1A1A1A]">
                        Today
                      </span>
                    )}
                  </span>
                  <span
                    className={
                      row.closed
                        ? "text-gray-400"
                        : isToday
                          ? "text-[#0D0D0D]"
                          : "text-gray-600"
                    }
                  >
                    {row.displayText}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SilkModal>
  );
}
