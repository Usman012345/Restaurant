"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Calendar, Check, Clock } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import type { FulfillmentType, LocationConfig } from "@/types/site";
import { SilkModal } from "@/components/menu/SilkModal";
import { generateScheduleDays } from "@/components/menu/menu-utils";

interface OrderTimeModalProps {
  open: boolean;
  onClose: () => void;
  location: LocationConfig;
  brandName?: string;
  fulfillment: FulfillmentType;
  currentScheduledFor: string | null;
  onConfirm: (scheduledFor: string | null) => void;
}

export function OrderTimeModal({
  open,
  onClose,
  location,
  brandName = "Shahi Darbar",
  fulfillment,
  currentScheduledFor,
  onConfirm,
}: OrderTimeModalProps) {
  const days = useMemo(
    () => generateScheduleDays(location, fulfillment),
    [location, fulfillment]
  );

  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [selectedSlotValue, setSelectedSlotValue] = useState<string>("ASAP");

  useEffect(() => {
    if (!open) return;
    if (!currentScheduledFor) {
      const firstOpenDayIdx = days.findIndex((d) => !d.closed);
      const idx = firstOpenDayIdx >= 0 ? firstOpenDayIdx : 0;
      setSelectedDayIdx(idx);
      setSelectedSlotValue(days[idx]?.slots[0]?.value ?? "ASAP");
      return;
    }

    const foundDayIdx = days.findIndex((d) =>
      d.slots.some((s) => s.value === currentScheduledFor)
    );
    if (foundDayIdx >= 0) {
      setSelectedDayIdx(foundDayIdx);
      setSelectedSlotValue(currentScheduledFor);
    } else {
      const firstOpenDayIdx = days.findIndex((d) => !d.closed);
      const idx = firstOpenDayIdx >= 0 ? firstOpenDayIdx : 0;
      setSelectedDayIdx(idx);
      setSelectedSlotValue(days[idx]?.slots[0]?.value ?? "ASAP");
    }
  }, [open, currentScheduledFor, days]);

  const activeDay = days[selectedDayIdx] ?? days[0];

  const handleSelectDay = (idx: number) => {
    setSelectedDayIdx(idx);
    const day = days[idx];
    if (day && day.slots.length > 0) {
      setSelectedSlotValue(day.slots[0].value);
    }
  };

  const handleConfirm = () => {
    if (activeDay?.closed || !selectedSlotValue) return;
    onConfirm(selectedSlotValue === "ASAP" ? null : selectedSlotValue);
    onClose();
  };

  return (
    <SilkModal
      open={open}
      onClose={onClose}
      title={`Schedule ${fulfillment === "delivery" ? "delivery" : "pickup"} time`}
      maxWidthClass="md:max-w-lg"
    >
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <Calendar className="h-4 w-4 text-mercury-ui-brand-primary" />
            <span>
              {brandName} - {location.shortName} (
              {TEMPLATE_CONFIG.regional.timeZoneLabel})
            </span>
          </div>

          {/* 7-Day Horizontal Date Selector */}
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {days.map((day, idx) => {
              const isSelected = idx === selectedDayIdx;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => handleSelectDay(idx)}
                  className={`flex min-w-[84px] shrink-0 flex-col items-center rounded-xl border px-3 py-2.5 text-center transition ${
                    isSelected
                      ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                      : day.closed
                        ? "border-gray-200 bg-[#F3F4F6] text-gray-400"
                        : "border-gray-200 bg-white text-[#0D0D0D] hover:border-gray-300"
                  }`}
                >
                  <span className="text-xs font-semibold">{day.title}</span>
                  <span
                    className={`mt-0.5 text-[11px] ${
                      isSelected ? "text-gray-300" : "text-gray-500"
                    }`}
                  >
                    {day.dateLabel}
                  </span>
                  {day.closed && (
                    <span
                      className={`mt-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                        isSelected
                          ? "bg-white/15 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      Closed
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 15-Minute Radio Slots */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Available times
              </span>
              {activeDay && !activeDay.closed && (
                <span className="text-xs text-gray-500">
                  {activeDay.displayText}
                </span>
              )}
            </div>

            {activeDay?.closed || activeDay?.slots.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-[#F3F4F6] p-6 text-center">
                <Clock className="mx-auto h-6 w-6 text-gray-400" />
                <p className="mt-2 text-sm font-semibold text-[#0D0D0D]">
                  Closed on {activeDay?.dayName}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Please choose another day above to schedule your order.
                </p>
              </div>
            ) : (
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {activeDay.slots.map((slot) => {
                  const isSelected = selectedSlotValue === slot.value;
                  return (
                    <button
                      key={slot.value}
                      type="button"
                      onClick={() => setSelectedSlotValue(slot.value)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                        isSelected
                          ? "border-[#0D0D0D] bg-[#F3F4F6]/80"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" />}
                        </span>
                        <span className="text-sm font-medium text-[#0D0D0D]">
                          {slot.label}
                        </span>
                      </div>

                      {slot.isAsap && (
                        <span className="rounded-full bg-mercury-ui-brand-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-mercury-ui-brand-dark">
                          Fastest
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-200 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            disabled={activeDay?.closed || activeDay?.slots.length === 0}
            onClick={handleConfirm}
            className="w-full rounded-full bg-mercury-ui-brand-primary px-5 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary shadow-xs transition hover:bg-mercury-ui-brand-dark disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
          >
            Set order time
          </button>
        </div>
      </div>
    </SilkModal>
  );
}
