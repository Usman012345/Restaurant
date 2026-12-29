"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { formatPhoneInput, isValidPhone } from "@/lib/format";
import type { BrandConfig, LocationConfig, LocationSlug } from "@/types/site";

interface ReservationFormProps {
  locations?: Record<LocationSlug, LocationConfig>;
  brand?: BrandConfig;
  defaultLocation?: LocationSlug;
}

const TIME_SLOTS = [
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "5:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
  "10:00 PM",
  "10:30 PM",
  "11:00 PM",
  "11:30 PM",
];

const PARTY_SIZES = [
  { label: "1-2", value: 2, display: "1-2 Guests" },
  { label: "3-4", value: 4, display: "3-4 Guests" },
  { label: "5-6", value: 6, display: "5-6 Guests" },
  { label: "7-9", value: 8, display: "7-9 Guests" },
  { label: "10+", value: 10, display: "10+ Guests" },
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface ConfirmedReservation {
  confirmationCode: string;
  locationSlug: LocationSlug;
  date: string;
  time: string;
  partySizeLabel: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
}

export function ReservationForm({
  locations = DEFAULT_SITE_CONFIG.locations,
  brand = DEFAULT_SITE_CONFIG.brand,
  defaultLocation = TEMPLATE_CONFIG.regional.defaultLocationSlug,
}: ReservationFormProps) {
  const [locationSlug, setLocationSlug] = useState<LocationSlug>(defaultLocation);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(getTodayIso);
  const [time, setTime] = useState("8:00 PM");
  const [partySizeLabel, setPartySizeLabel] = useState("1-2");
  const [specialRequests, setSpecialRequests] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedReservation | null>(null);

  const selectedLocation = locations[locationSlug];

  const isSelectedDayClosed = useMemo(() => {
    if (!date) return false;
    const parsed = new Date(`${date}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return false;
    const dayIndex = parsed.getDay();
    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ] as const;
    const dayName = dayNames[dayIndex];
    const schedule = selectedLocation.hours.store.find((h) => h.day === dayName);
    return schedule?.closed ?? false;
  }, [date, selectedLocation.hours.store]);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Please enter your full name.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!isValidPhone(phone)) {
      next.phone = `Please enter a valid mobile number (e.g. ${TEMPLATE_CONFIG.regional.phonePlaceholder}).`;
    }
    if (!date) {
      next.date = "Please choose a reservation date.";
    } else if (date < getTodayIso()) {
      next.date = "Reservation date cannot be in the past.";
    } else if (isSelectedDayClosed) {
      next.date = `${selectedLocation.shortName} is closed on the selected day. Please select another date.`;
    }
    if (!time) next.time = "Please select a preferred time.";
    if (!partySizeLabel) next.partySize = "Please select your party size.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    const partyEntry =
      PARTY_SIZES.find((p) => p.label === partySizeLabel) ?? PARTY_SIZES[0];

    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationSlug,
          guestName: name.trim(),
          guestEmail: email.trim(),
          guestPhone: phone.trim(),
          date,
          time,
          partySize: partyEntry.value,
          partySizeLabel: partyEntry.label,
          specialRequests: specialRequests.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(
          data?.error ||
            "We could not complete your reservation right now. Please try again or call the restaurant."
        );
        return;
      }

      const code =
        data?.reservation?.confirmationCode ||
        data?.confirmationCode ||
        `${TEMPLATE_CONFIG.identifiers.reservationPrefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      setConfirmed({
        confirmationCode: code,
        locationSlug,
        date,
        time,
        partySizeLabel: partyEntry.display,
        guestName: name.trim(),
        guestEmail: email.trim(),
        guestPhone: phone.trim(),
        specialRequests: specialRequests.trim() || undefined,
      });
    } catch {
      setServerError(
        "Network error while submitting your reservation. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    const loc = locations[confirmed.locationSlug];
    return (
      <div className="rounded-3xl border border-mercury-ui-brand-primary/40 bg-mercury-ui-tertiary p-6 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-mercury-ui-success/15 text-mercury-ui-success">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                Reservation Confirmed
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-white">
                We look forward to welcoming you
              </h2>
            </div>
          </div>
          <div className="rounded-xl border border-mercury-ui-brand-primary/30 bg-mercury-ui-primary px-4 py-2 text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-wider text-mercury-ui-text-placeholder">
              Confirmation Code
            </p>
            <p className="font-mono text-lg font-semibold text-mercury-ui-brand-primary">
              {confirmed.confirmationCode}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-mercury-ui-primary p-4">
            <p className="text-xs text-mercury-ui-text-placeholder flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-mercury-ui-brand-primary" /> Location
            </p>
            <p className="mt-1 font-medium text-white">{loc.name}</p>
            <p className="text-sm text-mercury-ui-text-secondary">{loc.address}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-mercury-ui-primary p-4">
            <p className="text-xs text-mercury-ui-text-placeholder flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-mercury-ui-brand-primary" /> Date & Time
            </p>
            <p className="mt-1 font-medium text-white">
              {confirmed.date} at {confirmed.time}
            </p>
            <p className="text-sm text-mercury-ui-text-secondary">{confirmed.partySizeLabel}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-mercury-ui-primary p-4">
            <p className="text-xs text-mercury-ui-text-placeholder">Guest Contact</p>
            <p className="mt-1 font-medium text-white">{confirmed.guestName}</p>
            <p className="text-sm text-mercury-ui-text-secondary">
              {confirmed.guestEmail} · {confirmed.guestPhone}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-mercury-ui-primary p-4">
            <p className="text-xs text-mercury-ui-text-placeholder">Special Requests</p>
            <p className="mt-1 text-sm text-mercury-ui-text-secondary">
              {confirmed.specialRequests || "None noted"}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setSpecialRequests("");
            }}
            className="rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-medium text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
          >
            Book another table
          </button>
          <Link
            href={`/menu/${confirmed.locationSlug}`}
            className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
          >
            Preview {loc.shortName} menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-10 shadow-2xl"
    >
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
          {brand.name} Dining Room
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl text-white">
          Reserve your table
        </h2>
        <p className="mt-2 text-sm text-mercury-ui-text-secondary">
          Select your preferred {TEMPLATE_CONFIG.regional.cityRegionLabel}{" "}
          branch, party size, and dining time.
        </p>
      </div>

      {!selectedLocation.reservationsEnabled && (
        <div className="mb-6 rounded-2xl border border-mercury-ui-warning/40 bg-mercury-ui-warning/10 p-4 text-sm text-mercury-ui-warning">
          Online reservations are currently paused for{" "}
          {selectedLocation.shortName}. Please call {selectedLocation.phone} to
          book directly.
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-mercury-ui-danger/40 bg-mercury-ui-danger/10 p-4 text-sm text-mercury-ui-danger"
        >
          {serverError}
        </div>
      )}

      {/* Location Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-white mb-3">
          Location <span className="text-mercury-ui-brand-primary">*</span>
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LOCATION_SLUGS.map((slug) => {
            const loc = locations[slug];
            const active = locationSlug === slug;
            return (
              <button
                key={slug}
                type="button"
                onClick={() => {
                  setLocationSlug(slug);
                  setErrors((prev) => ({ ...prev, date: "" }));
                }}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary/10 ring-1 ring-mercury-ui-brand-primary"
                    : "border-mercury-ui-border-input/60 bg-mercury-ui-primary hover:border-mercury-ui-border-input-focused"
                }`}
              >
                <span className="flex items-center gap-2 font-medium text-white">
                  <MapPin className="h-4 w-4 text-mercury-ui-brand-primary" />
                  {loc.shortName}
                </span>
                <span className="mt-1 text-xs text-mercury-ui-text-secondary">
                  {loc.address}
                </span>
                <span className="mt-1 flex items-center gap-1 text-xs text-mercury-ui-text-placeholder">
                  <Phone className="h-3 w-3" /> {loc.phone}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date, Preferred Time & Party Size */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="res-date"
            className="mb-2 flex items-center gap-1.5 text-sm font-medium text-white"
          >
            <Calendar className="h-4 w-4 text-mercury-ui-brand-primary" />
            Reservation Date <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="res-date"
            type="date"
            min={getTodayIso()}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setErrors((prev) => ({ ...prev, date: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.date && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.date}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="res-time"
            className="mb-2 flex items-center gap-1.5 text-sm font-medium text-white"
          >
            <Clock className="h-4 w-4 text-mercury-ui-brand-primary" />
            Preferred Time <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <select
            id="res-time"
            value={time}
            onChange={(e) => {
              setTime(e.target.value);
              setErrors((prev) => ({ ...prev, time: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {errors.time && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.time}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="res-party"
            className="mb-2 flex items-center gap-1.5 text-sm font-medium text-white"
          >
            <Users className="h-4 w-4 text-mercury-ui-brand-primary" />
            Party Size <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <select
            id="res-party"
            value={partySizeLabel}
            onChange={(e) => {
              setPartySizeLabel(e.target.value);
              setErrors((prev) => ({ ...prev, partySize: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          >
            {PARTY_SIZES.map((p) => (
              <option key={p.label} value={p.label}>
                {p.display}
              </option>
            ))}
          </select>
          {errors.partySize && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.partySize}</p>
          )}
        </div>
      </div>

      {/* Quick Time Slot Pills */}
      <div className="mt-5">
        <p className="mb-2 text-xs text-mercury-ui-text-placeholder">Quick select popular times:</p>
        <div className="flex flex-wrap gap-2">
          {["1:00 PM", "2:00 PM", "7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM"].map(
            (slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTime(slot)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  time === slot
                    ? "bg-mercury-ui-brand-primary text-mercury-ui-brand-accessible-over-primary"
                    : "border border-white/15 bg-mercury-ui-primary text-mercury-ui-text-secondary hover:border-mercury-ui-brand-primary"
                }`}
              >
                {slot}
              </button>
            )
          )}
        </div>
      </div>

      {/* Guest Details */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="res-name"
            className="mb-2 block text-sm font-medium text-white"
          >
            Name <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="res-name"
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((prev) => ({ ...prev, name: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="res-email"
            className="mb-2 block text-sm font-medium text-white"
          >
            Email <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="res-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="res-phone"
            className="mb-2 block text-sm font-medium text-white"
          >
            Phone <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="res-phone"
            type="tel"
            placeholder={TEMPLATE_CONFIG.regional.phonePlaceholder}
            value={phone}
            onChange={(e) => {
              setPhone(formatPhoneInput(e.target.value));
              setErrors((prev) => ({ ...prev, phone: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Special Requests */}
      <div className="mt-5">
        <label
          htmlFor="res-requests"
          className="mb-2 block text-sm font-medium text-white"
        >
          Special Requests
        </label>
        <textarea
          id="res-requests"
          rows={3}
          placeholder="Anniversary, birthday celebration, booth preference, high chair, or dietary notes..."
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
          className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
        />
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-mercury-ui-text-placeholder">
          Open daily for lunch and dinner. Parties of 10+ may receive a
          confirmation call from our host stand.
        </p>
        <button
          type="submit"
          disabled={submitting || !selectedLocation.reservationsEnabled}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary px-8 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Confirm Reservation"
          )}
        </button>
      </div>
    </form>
  );
}
