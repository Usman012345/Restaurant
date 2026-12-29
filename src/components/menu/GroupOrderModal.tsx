"use client";

import React, { useState } from "react";
import { Check, Copy, Share2, Users } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { formatPkr } from "@/lib/format";
import type {
  FulfillmentType,
  GroupOrderRecord,
  LocationConfig,
} from "@/types/site";
import { SilkModal } from "@/components/menu/SilkModal";

interface GroupOrderModalProps {
  open: boolean;
  onClose: () => void;
  location: LocationConfig;
  brandName?: string;
  fulfillment: FulfillmentType;
  onGroupOrderCreated?: (groupOrder: GroupOrderRecord) => void;
}

type SpendLimitChoice = "none" | "2000" | "3500" | "5000" | "custom";

const CLOSE_AFTER_OPTIONS = [
  { label: "30 minutes", minutes: 30 },
  { label: "1 hour", minutes: 60 },
  { label: "2 hours", minutes: 120 },
  { label: "4 hours", minutes: 240 },
  { label: "End of day", minutes: 480 },
];

export function GroupOrderModal({
  open,
  onClose,
  location,
  brandName = "Shahi Darbar",
  fulfillment,
  onGroupOrderCreated,
}: GroupOrderModalProps) {
  const [hostName, setHostName] = useState("");
  const [hostEmail, setHostEmail] = useState("");
  const [spendChoice, setSpendChoice] = useState<SpendLimitChoice>("none");
  const [customPkr, setCustomPkr] = useState("3000");
  const [closeAfterMinutes, setCloseAfterMinutes] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdGroup, setCreatedGroup] = useState<GroupOrderRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const shareUrl =
    createdGroup && typeof window !== "undefined"
      ? `${window.location.origin}/menu/${location.slug}?groupOrder=${encodeURIComponent(
          createdGroup.shareCode
        )}`
      : createdGroup
        ? `/menu/${location.slug}?groupOrder=${encodeURIComponent(createdGroup.shareCode)}`
        : "";

  const computeSpendingLimitPkr = (): number | undefined => {
    if (spendChoice === "none") return undefined;
    if (spendChoice === "custom") {
      const parsed = Number.parseFloat(customPkr);
      if (!Number.isFinite(parsed) || parsed < 500) return undefined;
      return Math.round(parsed);
    }
    return Number.parseInt(spendChoice, 10);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hostName.trim().length < 2) {
      setError("Please enter your name as the group order host.");
      return;
    }

    const spendingLimitPkr = computeSpendingLimitPkr();
    if (spendChoice === "custom" && !spendingLimitPkr) {
      setError("Please enter a valid custom PKR spend limit (Rs. 500 or more).");
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      hostName: hostName.trim(),
      hostEmail: hostEmail.trim() || undefined,
      locationSlug: location.slug,
      fulfillment,
      spendingLimitPkr,
      closeTime: new Date(Date.now() + closeAfterMinutes * 60_000).toISOString(),
    };

    try {
      const res = await fetch("/api/group-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const record: GroupOrderRecord = data.groupOrder ?? data;
        setCreatedGroup(record);
        onGroupOrderCreated?.(record);
        setSubmitting(false);
        return;
      }

      if (res.status !== 404) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error ?? "Unable to create group order. Please try again.");
        setSubmitting(false);
        return;
      }
    } catch {
      // Fallback if API route is not running
    }

    // Local fallback when API route returns 404 or is offline
    const now = Date.now();
    const fallbackRecord: GroupOrderRecord = {
      id: `grp-${now}`,
      shareCode: `${TEMPLATE_CONFIG.identifiers.orderPrefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      locationSlug: location.slug,
      fulfillment,
      hostName: payload.hostName,
      hostEmail: payload.hostEmail,
      spendingLimitPkr: payload.spendingLimitPkr,
      status: "open",
      participants: [
        {
          id: `part-${now}`,
          name: payload.hostName,
          joinedAt: new Date(now).toISOString(),
          items: [],
        },
      ],
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + closeAfterMinutes * 60_000).toISOString(),
    };
    setCreatedGroup(fallbackRecord);
    onGroupOrderCreated?.(fallbackRecord);
    setSubmitting(false);
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setCreatedGroup(null);
    setCopied(false);
    setError(null);
  };

  return (
    <SilkModal
      open={open}
      onClose={onClose}
      title="Start a group order"
      maxWidthClass="md:max-w-lg"
    >
      {createdGroup ? (
        <div className="space-y-5 p-5 sm:p-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-lg font-bold text-[#0D0D0D]">
              Group order is live!
            </h3>
            <p className="mt-1 text-xs text-gray-600">
              Share this link with coworkers, friends, or family so everyone can add
              their own dishes to your {location.shortName} {fulfillment} order.
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0D0D0D] shadow-xs">
              Code: <span className="font-mono">{createdGroup.shareCode}</span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
              Shareable group link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 rounded-xl border border-gray-300 bg-[#F3F4F6] px-3.5 py-2.5 text-xs font-medium text-[#0D0D0D] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0D0D0D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-gray-800"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-mercury-ui-success" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy link
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#F3F4F6] px-4 py-3 text-xs text-gray-700">
            <span>Host: <strong>{createdGroup.hostName}</strong></span>
            <span>
              Spend limit:{" "}
              <strong>
                {createdGroup.spendingLimitPkr
                  ? `${formatPkr(createdGroup.spendingLimitPkr)} / person`
                  : "No limit"}
              </strong>
            </span>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 rounded-full border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0D0D0D] transition hover:bg-[#F3F4F6]"
            >
              Create another
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-full bg-mercury-ui-brand-primary px-4 py-2.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-dark"
            >
              Start adding items
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start gap-3 rounded-xl bg-[#F3F4F6] p-3.5 text-xs text-gray-700">
              <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
              <span>
                Everyone orders what they want from{" "}
                <strong>{brandName} - {location.shortName}</strong> ({fulfillment}),
                and you check out together in one bag.
              </span>
            </div>

            <div>
              <label
                htmlFor="group-host-name"
                className="block text-sm font-semibold text-[#0D0D0D]"
              >
                Your name (Host) *
              </label>
              <input
                id="group-host-name"
                type="text"
                required
                value={hostName}
                onChange={(e) => {
                  setHostName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g., Ayesha Khan"
                className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="group-host-email"
                className="block text-sm font-semibold text-[#0D0D0D]"
              >
                Host email <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input
                id="group-host-email"
                type="email"
                value={hostEmail}
                onChange={(e) => setHostEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
              />
            </div>

            {/* Spend Limit Pills */}
            <div>
              <label className="block text-sm font-semibold text-[#0D0D0D]">
                Spend limit per guest
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    { id: "none", label: "No limit" },
                    { id: "2000", label: "Rs. 2,000" },
                    { id: "3500", label: "Rs. 3,500" },
                    { id: "5000", label: "Rs. 5,000" },
                    { id: "custom", label: "Custom" },
                  ] as const
                ).map((pill) => {
                  const active = spendChoice === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setSpendChoice(pill.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-[#0D0D0D] text-white"
                          : "bg-[#F3F4F6] text-[#0D0D0D] hover:bg-gray-200"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {spendChoice === "custom" && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-600">Rs.</span>
                  <input
                    type="number"
                    min="500"
                    step="100"
                    value={customPkr}
                    onChange={(e) => setCustomPkr(e.target.value)}
                    placeholder="3000"
                    className="w-32 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
                  />
                  <span className="text-xs text-gray-500">per person</span>
                </div>
              )}
            </div>

            {/* Close Orders After */}
            <div>
              <label
                htmlFor="close-orders-after"
                className="block text-sm font-semibold text-[#0D0D0D]"
              >
                Close orders after
              </label>
              <select
                id="close-orders-after"
                value={closeAfterMinutes}
                onChange={(e) => setCloseAfterMinutes(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
              >
                {CLOSE_AFTER_OPTIONS.map((opt) => (
                  <option key={opt.minutes} value={opt.minutes}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}
          </div>

          <div className="border-t border-gray-200 bg-white px-5 py-4 sm:px-6">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-mercury-ui-brand-primary px-5 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary shadow-xs transition hover:bg-mercury-ui-brand-dark disabled:opacity-60"
            >
              {submitting ? "Creating group order..." : "Create group order link"}
            </button>
          </div>
        </form>
      )}
    </SilkModal>
  );
}
