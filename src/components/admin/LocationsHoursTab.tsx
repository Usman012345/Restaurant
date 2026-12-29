"use client";

import React, { useState } from "react";
import { AlertOctagon, Clock, Copy, MapPin } from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import type {
  DayHours,
  LocationConfig,
  LocationSchedule,
  LocationSlug,
  SettingsConfig,
  SiteConfig,
} from "@/types/site";
import { parsePkrInput, pkrToInputValue } from "./adminApi";
import {
  FieldLabel,
  GhostButton,
  ImagePreviewField,
  SectionCard,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "./AdminUi";

interface LocationsHoursTabProps {
  config: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

type ScheduleKind = keyof LocationSchedule;

function rateToPercentStr(rate: number): string {
  const pct = rate <= 1 ? rate * 100 : rate;
  return (Math.round(pct * 100) / 100).toString();
}

function percentStrToRate(val: string): number {
  const parsed = Number.parseFloat(val);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round((parsed / 100) * 100000) / 100000;
}

export function LocationsHoursTab({ config, onChange }: LocationsHoursTabProps) {
  const [selectedLoc, setSelectedLoc] = useState<LocationSlug>(
    TEMPLATE_CONFIG.regional.defaultLocationSlug
  );
  const [scheduleKind, setScheduleKind] = useState<ScheduleKind>("store");

  const loc = config.locations[selectedLoc];
  const branchNamesJoined = LOCATION_SLUGS.map(
    (s) => config.locations[s]?.shortName ?? s
  ).join(" & ");

  const updateLocation = (nextLoc: LocationConfig) => {
    onChange({
      ...config,
      locations: {
        ...config.locations,
        [selectedLoc]: nextLoc,
      },
    });
  };

  const updateLocationField = <K extends keyof LocationConfig>(
    key: K,
    value: LocationConfig[K]
  ) => {
    updateLocation({ ...loc, [key]: value });
  };

  const updateDayHours = (idx: number, nextDay: DayHours) => {
    const arr = [...loc.hours[scheduleKind]];
    arr[idx] = nextDay;
    updateLocation({
      ...loc,
      hours: {
        ...loc.hours,
        [scheduleKind]: arr,
      },
    });
  };

  const copyStoreHoursToAll = () => {
    const clonedStore = loc.hours.store.map((d) => ({ ...d }));
    updateLocation({
      ...loc,
      hours: {
        store: clonedStore,
        pickup: clonedStore.map((d) => ({ ...d })),
        delivery: clonedStore.map((d) => ({ ...d })),
      },
    });
  };

  const updateSettings = <K extends keyof SettingsConfig>(
    key: K,
    value: SettingsConfig[K]
  ) => {
    onChange({
      ...config,
      settings: {
        ...config.settings,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Emergency Operational Controls & Rates */}
      <SectionCard
        title="Operational Settings & Emergency Controls"
        description="Global ordering pause switch, tax rate, loyalty earn rate, gift card fee, and delivery minimums."
      >
        <div
          className={`mb-5 rounded-xl border p-4 transition-colors ${
            config.settings.onlineOrderingPaused
              ? "border-[#FF4750]/50 bg-[#FF4750]/10"
              : "border-white/10 bg-[#0D0D0D]"
          }`}
        >
          <div className="mb-3 flex items-center gap-2">
            <AlertOctagon
              className={`h-4 w-4 ${
                config.settings.onlineOrderingPaused
                  ? "text-[#FF4750]"
                  : "text-[#D49653]"
              }`}
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-white">
              Emergency Online Ordering Circuit Breaker
            </span>
          </div>
          <ToggleSwitch
            checked={config.settings.onlineOrderingPaused}
            onChange={(checked) => updateSettings("onlineOrderingPaused", checked)}
            label="Pause All Online Ordering"
            description={`Immediately halts new checkout submissions across ${branchNamesJoined} and displays the paused notice.`}
            danger
          />
          <div className="mt-3">
            <FieldLabel label="Paused Banner Message">
              <TextArea
                rows={2}
                value={config.settings.pausedMessage}
                onChange={(v) => updateSettings("pausedMessage", v)}
              />
            </FieldLabel>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <FieldLabel
            label="Tax Rate (%)"
            hint={`Stored: ${config.settings.taxRate}`}
          >
            <TextInput
              type="number"
              step="0.01"
              min="0"
              value={rateToPercentStr(config.settings.taxRate)}
              onChange={(v) => updateSettings("taxRate", percentStrToRate(v))}
            />
          </FieldLabel>
          <FieldLabel label="Loyalty Points / Rs. 100">
            <TextInput
              type="number"
              min="0"
              value={config.settings.loyaltyPointsPerUnit}
              onChange={(v) =>
                updateSettings(
                  "loyaltyPointsPerUnit",
                  Number.parseFloat(v) || 0
                )
              }
            />
          </FieldLabel>
          <FieldLabel
            label="Gift Card Fee (%)"
            hint={`Stored: ${config.settings.giftCardFeeRate}`}
          >
            <TextInput
              type="number"
              step="0.01"
              min="0"
              value={rateToPercentStr(config.settings.giftCardFeeRate)}
              onChange={(v) => updateSettings("giftCardFeeRate", percentStrToRate(v))}
            />
          </FieldLabel>
          <FieldLabel label="Delivery Fee (PKR)">
            <TextInput
              type="number"
              step="10"
              min="0"
              value={pkrToInputValue(config.settings.deliveryFeePkr)}
              onChange={(v) =>
                updateSettings("deliveryFeePkr", parsePkrInput(v))
              }
            />
          </FieldLabel>
          <FieldLabel label="Min Delivery Order (PKR)">
            <TextInput
              type="number"
              step="50"
              min="0"
              value={pkrToInputValue(config.settings.minDeliveryOrderPkr)}
              onChange={(v) =>
                updateSettings("minDeliveryOrderPkr", parsePkrInput(v))
              }
            />
          </FieldLabel>
        </div>
      </SectionCard>

      {/* Location Selector & Profile */}
      <SectionCard
        title="Location Details & Map Coordinates"
        description={`Edit ${branchNamesJoined} contact info, map pins, Google links, and fulfillment flags.`}
        actions={
          <div className="flex rounded-[10px] border border-white/15 bg-[#0D0D0D] p-1">
            {LOCATION_SLUGS.map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => setSelectedLoc(slug)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedLoc === slug
                    ? "bg-[#D49653] text-[#1A1A1A]"
                    : "text-[#D6D6D6] hover:text-white"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                {config.locations[slug]?.shortName ?? slug}
              </button>
            ))}
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Location Display Name">
            <TextInput
              value={loc.name}
              onChange={(v) => updateLocationField("name", v)}
            />
          </FieldLabel>
          <FieldLabel label="Short Name">
            <TextInput
              value={loc.shortName}
              onChange={(v) => updateLocationField("shortName", v)}
            />
          </FieldLabel>
          <FieldLabel label="Full Formatted Address">
            <TextInput
              value={loc.address}
              onChange={(v) => updateLocationField("address", v)}
            />
          </FieldLabel>
          <FieldLabel label="Street">
            <TextInput
              value={loc.street}
              onChange={(v) => updateLocationField("street", v)}
            />
          </FieldLabel>
          <FieldLabel label="City, Province & Postal Code">
            <TextInput
              value={loc.cityStateZip}
              onChange={(v) => updateLocationField("cityStateZip", v)}
            />
          </FieldLabel>
          <FieldLabel label="Primary Phone">
            <TextInput
              type="tel"
              value={loc.phone}
              onChange={(v) => updateLocationField("phone", v)}
            />
          </FieldLabel>
          <FieldLabel label="Alternate Phone">
            <TextInput
              type="tel"
              value={loc.altPhone ?? ""}
              onChange={(v) => updateLocationField("altPhone", v)}
            />
          </FieldLabel>
          <FieldLabel label="Location Email">
            <TextInput
              type="email"
              value={loc.email ?? ""}
              onChange={(v) => updateLocationField("email", v)}
            />
          </FieldLabel>
          <FieldLabel label="Latitude">
            <TextInput
              type="number"
              step="0.0001"
              value={loc.lat}
              onChange={(v) =>
                updateLocationField("lat", Number.parseFloat(v) || 0)
              }
            />
          </FieldLabel>
          <FieldLabel label="Longitude">
            <TextInput
              type="number"
              step="0.0001"
              value={loc.lon}
              onChange={(v) =>
                updateLocationField("lon", Number.parseFloat(v) || 0)
              }
            />
          </FieldLabel>
          <FieldLabel label="Estimated Prep Time (min)">
            <TextInput
              type="number"
              min="5"
              value={loc.estimatedPrepMinutes}
              onChange={(v) =>
                updateLocationField(
                  "estimatedPrepMinutes",
                  Number.parseInt(v, 10) || 20
                )
              }
            />
          </FieldLabel>
          <FieldLabel label="Delivery Radius (km)">
            <TextInput
              type="number"
              min="1"
              value={loc.deliveryRadiusKm}
              onChange={(v) =>
                updateLocationField(
                  "deliveryRadiusKm",
                  Number.parseFloat(v) || 5
                )
              }
            />
          </FieldLabel>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <ImagePreviewField
            label="Static Map URL"
            value={loc.staticMapUrl}
            onChange={(v) => updateLocationField("staticMapUrl", v)}
          />
          <ImagePreviewField
            label="Location Photo URL"
            value={loc.photoUrl}
            onChange={(v) => updateLocationField("photoUrl", v)}
          />
          <FieldLabel label="Google Maps Search URL">
            <TextInput
              type="url"
              value={loc.googleMapsSearchUrl}
              onChange={(v) => updateLocationField("googleMapsSearchUrl", v)}
            />
          </FieldLabel>
          <FieldLabel label="Google Maps Directions URL">
            <TextInput
              type="url"
              value={loc.directionsUrl}
              onChange={(v) => updateLocationField("directionsUrl", v)}
            />
          </FieldLabel>
          <div className="md:col-span-2">
            <FieldLabel label="Google Place / CID URL">
              <TextInput
                type="url"
                value={loc.cidUrl}
                onChange={(v) => updateLocationField("cidUrl", v)}
              />
            </FieldLabel>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <ToggleSwitch
            checked={loc.orderingEnabled}
            onChange={(checked) => updateLocationField("orderingEnabled", checked)}
            label={`Online Ordering Enabled (${loc.shortName})`}
          />
          <ToggleSwitch
            checked={loc.reservationsEnabled}
            onChange={(checked) =>
              updateLocationField("reservationsEnabled", checked)
            }
            label={`Reservations Enabled (${loc.shortName})`}
          />
        </div>
      </SectionCard>

      {/* 7-Day Store / Pickup / Delivery Hours */}
      <SectionCard
        title={`${loc.shortName} 7-Day Operating Hours`}
        description="Configure Store, Pickup, and Delivery hours in 12-hour AM/PM format (e.g. 11:00 AM and 9:30 PM) for live open/closed status and scheduled ordering slots."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-[10px] border border-white/15 bg-[#0D0D0D] p-1">
              {(["store", "pickup", "delivery"] as ScheduleKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setScheduleKind(kind)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                    scheduleKind === kind
                      ? "bg-[#D49653] text-[#1A1A1A]"
                      : "text-[#D6D6D6] hover:text-white"
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  {kind}
                </button>
              ))}
            </div>
            <GhostButton onClick={copyStoreHoursToAll}>
              <Copy className="h-3.5 w-3.5" />
              Copy Store Hours to All
            </GhostButton>
          </div>
        }
      >
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="bg-[#0D0D0D] text-[11px] uppercase tracking-wider text-[#AAAAAA]">
              <tr>
                <th className="px-4 py-3">Day</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Open Time</th>
                <th className="px-4 py-3">Close Time</th>
                <th className="px-4 py-3">Display Text</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-[#1A1A1A]">
              {loc.hours[scheduleKind].map((dayRow, idx) => (
                <tr key={dayRow.day}>
                  <td className="px-4 py-2.5 font-medium text-white">
                    {dayRow.day}
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateDayHours(idx, {
                          ...dayRow,
                          closed: !dayRow.closed,
                          displayText: !dayRow.closed
                            ? "Closed"
                            : dayRow.displayText === "Closed"
                              ? "12:30 PM - 11:30 PM"
                              : dayRow.displayText,
                        })
                      }
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        dayRow.closed
                          ? "bg-[#FF4750]/15 text-[#FF4750]"
                          : "bg-[#39C769]/15 text-[#39C769]"
                      }`}
                    >
                      {dayRow.closed ? "Closed" : "Open"}
                    </button>
                  </td>
                  <td className="px-4 py-2.5">
                    <TextInput
                      value={dayRow.openTime ?? ""}
                      disabled={dayRow.closed}
                      placeholder="12:30 PM"
                      onChange={(v) =>
                        updateDayHours(idx, { ...dayRow, openTime: v })
                      }
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <TextInput
                      value={dayRow.closeTime ?? ""}
                      disabled={dayRow.closed}
                      placeholder="11:30 PM"
                      onChange={(v) =>
                        updateDayHours(idx, { ...dayRow, closeTime: v })
                      }
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <TextInput
                      value={dayRow.displayText}
                      placeholder="12:30 PM - 11:30 PM"
                      onChange={(v) =>
                        updateDayHours(idx, { ...dayRow, displayText: v })
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
