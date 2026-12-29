"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Check, MapPin, Phone, Truck, Store } from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import type {
  FulfillmentType,
  LocationConfig,
  LocationSlug,
} from "@/types/site";
import { SilkModal } from "@/components/menu/SilkModal";
import { getLocationStatus } from "@/components/menu/menu-utils";

interface OrderDetailsModalProps {
  open: boolean;
  onClose: () => void;
  locations: Record<LocationSlug, LocationConfig>;
  brandName?: string;
  currentLocation: LocationSlug;
  currentFulfillment: FulfillmentType;
  currentDeliveryAddress?: string;
  cartItemCount: number;
  onConfirm: (params: {
    locationSlug: LocationSlug;
    fulfillment: FulfillmentType;
    deliveryAddress?: string;
    clearCart?: boolean;
  }) => void;
}

export function OrderDetailsModal({
  open,
  onClose,
  locations,
  brandName = "Shahi Darbar",
  currentLocation,
  currentFulfillment,
  currentDeliveryAddress = "",
  cartItemCount,
  onConfirm,
}: OrderDetailsModalProps) {
  const [fulfillment, setFulfillment] = useState<FulfillmentType>(currentFulfillment);
  const [selectedLocation, setSelectedLocation] = useState<LocationSlug>(currentLocation);
  const [deliveryAddress, setDeliveryAddress] = useState(currentDeliveryAddress);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFulfillment(currentFulfillment);
    setSelectedLocation(currentLocation);
    setDeliveryAddress(currentDeliveryAddress);
    setError(null);
  }, [open, currentFulfillment, currentLocation, currentDeliveryAddress]);

  const isSwitchingWithItems =
    selectedLocation !== currentLocation && cartItemCount > 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (fulfillment === "delivery" && deliveryAddress.trim().length < 5) {
      setError("Please enter your full delivery street address.");
      return;
    }

    onConfirm({
      locationSlug: selectedLocation,
      fulfillment,
      deliveryAddress: fulfillment === "delivery" ? deliveryAddress.trim() : undefined,
      clearCart: isSwitchingWithItems,
    });
    onClose();
  };

  const locationOrder = LOCATION_SLUGS;

  return (
    <SilkModal
      open={open}
      onClose={onClose}
      title="Order details"
      maxWidthClass="md:max-w-lg"
    >
      <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Pickup / Delivery Tabs */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">
              How would you like your order?
            </label>
            <div className="grid grid-cols-2 rounded-xl bg-[#F3F4F6] p-1">
              <button
                type="button"
                onClick={() => {
                  setFulfillment("pickup");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                  fulfillment === "pickup"
                    ? "bg-[#0D0D0D] text-white shadow-xs"
                    : "text-gray-700 hover:text-[#0D0D0D]"
                }`}
              >
                <Store className="h-4 w-4" />
                Pickup
              </button>
              <button
                type="button"
                onClick={() => {
                  setFulfillment("delivery");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                  fulfillment === "delivery"
                    ? "bg-[#0D0D0D] text-white shadow-xs"
                    : "text-gray-700 hover:text-[#0D0D0D]"
                }`}
              >
                <Truck className="h-4 w-4" />
                Delivery
              </button>
            </div>
          </div>

          {/* Delivery Street Address Input */}
          {fulfillment === "delivery" && (
            <div>
              <label
                htmlFor="delivery-address-input"
                className="block text-sm font-semibold text-[#0D0D0D]"
              >
                Delivery street address
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-gray-400" />
                <input
                  id="delivery-address-input"
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="House/Plot #, Street, Block/Phase, Lahore"
                  className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Delivered within {locations[selectedLocation].deliveryRadiusKm}{" "}
                {TEMPLATE_CONFIG.regional.distanceUnit} of {brandName}{" "}
                {locations[selectedLocation].shortName}.
              </p>
            </div>
          )}

          {/* Branch Selector Cards */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">
              Select restaurant location
            </label>
            <div className="space-y-3">
              {locationOrder.map((slug) => {
                const loc = locations[slug];
                const isSelected = selectedLocation === slug;
                const status = getLocationStatus(loc, fulfillment);
                const todayHours = status.todayHours?.displayText ?? "See hours";

                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => setSelectedLocation(slug)}
                    className={`flex w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary/8 ring-1 ring-mercury-ui-brand-primary"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold text-[#0D0D0D]">
                          {brandName} - {loc.shortName}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            status.isOpen
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {status.shortStatus}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">{loc.address}</p>
                      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {loc.phone}
                        </span>
                        <span>
                          Today ({fulfillment}): {todayHours}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {isSwitchingWithItems && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Switching from{" "}
                <strong>{locations[currentLocation].shortName}</strong> to{" "}
                <strong>{locations[selectedLocation].shortName}</strong> will
                clear the {cartItemCount} item{cartItemCount === 1 ? "" : "s"} in
                your cart because prices and menus vary by location.
              </span>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="border-t border-gray-200 bg-white px-5 py-4 sm:px-6">
          <button
            type="submit"
            className="w-full rounded-full bg-mercury-ui-brand-primary px-5 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary shadow-xs transition hover:bg-mercury-ui-brand-dark"
          >
            {isSwitchingWithItems
              ? `Switch to ${locations[selectedLocation].shortName}`
              : "Confirm order details"}
          </button>
        </div>
      </form>
    </SilkModal>
  );
}
