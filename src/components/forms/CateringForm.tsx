"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, MapPin, Truck, Store } from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { formatPhoneInput, isValidPhone } from "@/lib/format";
import type {
  CateringPageConfig,
  LocationConfig,
  LocationSlug,
} from "@/types/site";

interface CateringFormProps {
  catering?: CateringPageConfig;
  locations?: Record<LocationSlug, LocationConfig>;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function CateringForm({
  catering = DEFAULT_SITE_CONFIG.pages.catering,
  locations = DEFAULT_SITE_CONFIG.locations,
}: CateringFormProps) {
  const guestOptions = catering.guestOptions?.length
    ? catering.guestOptions
    : ["1-9", "10-19", "20-29", "30-39", "40-49", "50+"];
  const fulfillmentOptions = catering.fulfillmentOptions?.length
    ? catering.fulfillmentOptions
    : (["Delivery", "Pickup"] as ("Delivery" | "Pickup")[]);

  const [locationSlug, setLocationSlug] = useState<LocationSlug>(LOCATION_SLUGS[0]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("13:00");
  const [guests, setGuests] = useState(guestOptions[2] ?? "20-29");
  const [fulfillment, setFulfillment] = useState<"Delivery" | "Pickup">(
    fulfillmentOptions[0] ?? "Delivery"
  );

  // Conditional Delivery Address
  const [street, setStreet] = useState("");
  const [unit, setUnit] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState(
    TEMPLATE_CONFIG.regional.regionCodeDefault
  );
  const [zip, setZip] = useState("");

  const [orderDetails, setOrderDetails] = useState("");
  const [dietaryRestrictions, setDietaryRestrictions] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    id: string;
    contactName: string;
    eventDate: string;
    guestRange: string;
    fulfillment: "Delivery" | "Pickup";
    locationSlug: LocationSlug;
  } | null>(null);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Full name is required.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!isValidPhone(phone)) {
      next.phone = `Please enter a valid mobile number (e.g. ${TEMPLATE_CONFIG.regional.phonePlaceholder}).`;
    }
    if (!eventDate) {
      next.eventDate = "Event date is required.";
    } else if (eventDate < getTodayIso()) {
      next.eventDate = "Event date cannot be in the past.";
    }
    if (!eventTime) next.eventTime = "Event time is required.";
    if (!guests) next.guests = "Please select guest count.";

    if (fulfillment === "Delivery") {
      if (!street.trim()) next.street = "Street address is required for delivery.";
      if (!city.trim()) next.city = "City is required for delivery.";
      if (!stateCode.trim()) next.stateCode = "Province is required.";
      if (!/^\d{5}$/.test(zip.trim())) {
        next.zip = "Please enter a valid 5-digit postal code.";
      }
    }

    if (!orderDetails.trim()) {
      next.orderDetails = "Please describe the dishes or catering style you have in mind.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    const formattedAddress =
      fulfillment === "Delivery"
        ? [street.trim(), unit.trim(), `${city.trim()}, ${stateCode.trim()} ${zip.trim()}`]
            .filter(Boolean)
            .join(", ")
        : undefined;

    const combinedNotes = [
      `Order Details: ${orderDetails.trim()}`,
      dietaryRestrictions.trim()
        ? `Dietary Restrictions: ${dietaryRestrictions.trim()}`
        : null,
      specialInstructions.trim()
        ? `Special Instructions: ${specialInstructions.trim()}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    setSubmitting(true);
    try {
      const res = await fetch("/api/catering", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationSlug,
          fulfillment,
          eventDate,
          eventTime,
          guestRange: guests,
          contactName: fullName.trim(),
          contactEmail: email.trim(),
          contactPhone: phone.trim(),
          deliveryAddress: formattedAddress,
          address:
            fulfillment === "Delivery"
              ? {
                  street: street.trim(),
                  unit: unit.trim(),
                  city: city.trim(),
                  state: stateCode.trim(),
                  zip: zip.trim(),
                }
              : undefined,
          orderDetails: orderDetails.trim(),
          dietaryRestrictions: dietaryRestrictions.trim() || undefined,
          specialInstructions: specialInstructions.trim() || undefined,
          notes: combinedNotes,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(
          data?.error ||
            "Unable to submit your catering inquiry right now. Please try again or call us."
        );
        return;
      }

      setSubmittedRecord({
        id: data?.inquiry?.id || data?.id || `CAT-${Date.now().toString().slice(-5)}`,
        contactName: fullName.trim(),
        eventDate,
        guestRange: guests,
        fulfillment,
        locationSlug,
      });
    } catch {
      setServerError("Network error while submitting catering inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRecord) {
    const loc = locations[submittedRecord.locationSlug];
    return (
      <div className="rounded-3xl border border-mercury-ui-brand-primary/40 bg-mercury-ui-tertiary p-8 sm:p-10">
        <div className="flex items-center gap-3 text-mercury-ui-success">
          <CheckCircle2 className="h-7 w-7" />
          <span className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            Catering Inquiry Received
          </span>
        </div>
        <h3 className="mt-3 font-display text-3xl text-white">
          Thank you, {submittedRecord.contactName}
        </h3>
        <p className="mt-2 text-sm text-mercury-ui-text-secondary">
          Our catering coordinator from{" "}
          <span className="text-white font-medium">{loc.name}</span> will review
          your menu preferences and reach out within 24 hours with a tailored
          proposal.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-2xl border border-white/10 bg-mercury-ui-primary p-5 text-sm">
          <div>
            <p className="text-xs text-mercury-ui-text-placeholder">Reference ID</p>
            <p className="mt-1 font-mono text-mercury-ui-brand-primary">{submittedRecord.id}</p>
          </div>
          <div>
            <p className="text-xs text-mercury-ui-text-placeholder">Event Date & Service</p>
            <p className="mt-1 text-white">
              {submittedRecord.eventDate} · {submittedRecord.fulfillment}
            </p>
          </div>
          <div>
            <p className="text-xs text-mercury-ui-text-placeholder">Estimated Guests</p>
            <p className="mt-1 text-white">{submittedRecord.guestRange} guests</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmittedRecord(null);
            setOrderDetails("");
            setDietaryRestrictions("");
            setSpecialInstructions("");
          }}
          className="mt-6 rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-medium text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
        >
          Submit another inquiry
        </button>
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
          Request a Proposal
        </p>
        <h3 className="mt-2 font-display text-2xl sm:text-3xl text-white">
          Plan your catering order
        </h3>
        <p className="mt-2 text-sm text-mercury-ui-text-secondary">
          Share your event date, guest count, and preferred dishes. We serve{" "}
          {LOCATION_SLUGS.map((slug) => locations[slug].shortName).join(" and ")}{" "}
          as well as venues across {TEMPLATE_CONFIG.regional.cityRegionLabel}.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-mercury-ui-danger/40 bg-mercury-ui-danger/10 p-4 text-sm text-mercury-ui-danger"
        >
          {serverError}
        </div>
      )}

      {/* Catering Kitchen Location */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-white">
          Fulfilling Kitchen
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LOCATION_SLUGS.map((slug) => {
            const loc = locations[slug];
            const active = locationSlug === slug;
            return (
              <button
                key={slug}
                type="button"
                onClick={() => setLocationSlug(slug)}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary/10"
                    : "border-mercury-ui-border-input/60 bg-mercury-ui-primary hover:border-mercury-ui-border-input-focused"
                }`}
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                <div>
                  <p className="text-sm font-medium text-white">{loc.shortName}</p>
                  <p className="text-xs text-mercury-ui-text-placeholder">{loc.address}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contact Info */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="cat-name" className="mb-2 block text-sm font-medium text-white">
            Full Name <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="cat-name"
            type="text"
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              setErrors((p) => ({ ...p, fullName: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="cat-email" className="mb-2 block text-sm font-medium text-white">
            Email <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="cat-email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((p) => ({ ...p, email: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="cat-phone" className="mb-2 block text-sm font-medium text-white">
            Phone <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="cat-phone"
            type="tel"
            placeholder={TEMPLATE_CONFIG.regional.phonePlaceholder}
            value={phone}
            onChange={(e) => {
              setPhone(formatPhoneInput(e.target.value));
              setErrors((p) => ({ ...p, phone: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Date, Time, Guests */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="cat-date" className="mb-2 block text-sm font-medium text-white">
            Date <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="cat-date"
            type="date"
            min={getTodayIso()}
            value={eventDate}
            onChange={(e) => {
              setEventDate(e.target.value);
              setErrors((p) => ({ ...p, eventDate: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.eventDate && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.eventDate}</p>
          )}
        </div>

        <div>
          <label htmlFor="cat-time" className="mb-2 block text-sm font-medium text-white">
            Time <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="cat-time"
            type="time"
            value={eventTime}
            onChange={(e) => {
              setEventTime(e.target.value);
              setErrors((p) => ({ ...p, eventTime: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.eventTime && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.eventTime}</p>
          )}
        </div>

        <div>
          <label htmlFor="cat-guests" className="mb-2 block text-sm font-medium text-white">
            Guests <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <select
            id="cat-guests"
            value={guests}
            onChange={(e) => {
              setGuests(e.target.value);
              setErrors((p) => ({ ...p, guests: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          >
            {guestOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt} guests
              </option>
            ))}
          </select>
          {errors.guests && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.guests}</p>
          )}
        </div>
      </div>

      {/* Delivery / Pickup Toggle */}
      <div className="mt-6">
        <label className="mb-2 block text-sm font-medium text-white">
          Delivery or Pickup <span className="text-mercury-ui-brand-primary">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3 max-w-md">
          {fulfillmentOptions.map((opt) => {
            const active = fulfillment === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFulfillment(opt)}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3 px-4 text-sm font-medium transition ${
                  active
                    ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary text-mercury-ui-brand-accessible-over-primary"
                    : "border-mercury-ui-border-input bg-mercury-ui-primary text-white hover:border-mercury-ui-border-input-focused"
                }`}
              >
                {opt === "Delivery" ? (
                  <Truck className="h-4 w-4" />
                ) : (
                  <Store className="h-4 w-4" />
                )}
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Conditional Delivery Address */}
      {fulfillment === "Delivery" && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-mercury-ui-primary p-5">
          <p className="mb-4 text-sm font-medium text-mercury-ui-brand-primary">
            Delivery Address
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
            <div className="sm:col-span-4">
              <label htmlFor="cat-street" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                Street Address <span className="text-mercury-ui-brand-primary">*</span>
              </label>
              <input
                id="cat-street"
                type="text"
                placeholder="14-B MM Alam Road"
                value={street}
                onChange={(e) => {
                  setStreet(e.target.value);
                  setErrors((p) => ({ ...p, street: "" }));
                }}
                className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-tertiary px-3.5 py-2.5 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
              {errors.street && (
                <p className="mt-1 text-xs text-mercury-ui-danger">{errors.street}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cat-unit" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                Floor / Hall
              </label>
              <input
                id="cat-unit"
                type="text"
                placeholder="Marquee / Hall B"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-tertiary px-3.5 py-2.5 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="cat-city" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                City / Sector <span className="text-mercury-ui-brand-primary">*</span>
              </label>
              <input
                id="cat-city"
                type="text"
                placeholder="Gulberg III / DHA Lahore"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setErrors((p) => ({ ...p, city: "" }));
                }}
                className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-tertiary px-3.5 py-2.5 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-mercury-ui-danger">{errors.city}</p>
              )}
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="cat-state" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                Province <span className="text-mercury-ui-brand-primary">*</span>
              </label>
              <input
                id="cat-state"
                type="text"
                maxLength={32}
                value={stateCode}
                onChange={(e) => {
                  setStateCode(e.target.value);
                  setErrors((p) => ({ ...p, stateCode: "" }));
                }}
                className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-tertiary px-3.5 py-2.5 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
              {errors.stateCode && (
                <p className="mt-1 text-xs text-mercury-ui-danger">{errors.stateCode}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cat-zip" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                Postal Code <span className="text-mercury-ui-brand-primary">*</span>
              </label>
              <input
                id="cat-zip"
                type="text"
                inputMode="numeric"
                placeholder={TEMPLATE_CONFIG.regional.postalPlaceholder}
                value={zip}
                onChange={(e) => {
                  setZip(e.target.value.replace(/[^\d]/g, "").slice(0, 5));
                  setErrors((p) => ({ ...p, zip: "" }));
                }}
                className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-tertiary px-3.5 py-2.5 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
              {errors.zip && (
                <p className="mt-1 text-xs text-mercury-ui-danger">{errors.zip}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Details, Dietary & Special Instructions */}
      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="cat-details" className="mb-2 block text-sm font-medium text-white">
            Order Details <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <textarea
            id="cat-details"
            rows={3}
            placeholder="Tell us about your event type and preferred dishes (e.g., Lahori Mutton Karahi, Chicken Malai Boti, Seekh Kabab, Roghani Naan, Chaunsa Mango Lassi, live tandoor setup)..."
            value={orderDetails}
            onChange={(e) => {
              setOrderDetails(e.target.value);
              setErrors((p) => ({ ...p, orderDetails: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.orderDetails && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.orderDetails}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-dietary" className="mb-2 block text-sm font-medium text-white">
              Dietary Restrictions
            </label>
            <input
              id="cat-dietary"
              type="text"
              placeholder="Vegan, nut-free, gluten-free, halal, spice level..."
              value={dietaryRestrictions}
              onChange={(e) => setDietaryRestrictions(e.target.value)}
              className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cat-instructions" className="mb-2 block text-sm font-medium text-white">
              Special Instructions
            </label>
            <input
              id="cat-instructions"
              type="text"
              placeholder="Venue loading dock, setup time, serving utensils..."
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary px-8 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending Inquiry...
            </>
          ) : (
            "Submit Catering Request"
          )}
        </button>
      </div>
    </form>
  );
}
