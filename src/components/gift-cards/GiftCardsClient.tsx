"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  Loader2,
  Lock,
  Search,
  Send,
} from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { formatPkr } from "@/lib/format";
import type {
  BrandConfig,
  GiftCardsPageConfig,
  LocationConfig,
  LocationSlug,
  SettingsConfig,
} from "@/types/site";
import { GiftCardArt } from "./GiftCardArt";

interface GiftCardsClientProps {
  giftCards?: GiftCardsPageConfig;
  brand?: BrandConfig;
  settings?: SettingsConfig;
  locations?: Record<LocationSlug, LocationConfig>;
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

interface IssuedGiftCard {
  code: string;
  themeId: string;
  initialAmountPkr: number;
  serviceFeePkr: number;
  totalChargedPkr: number;
  recipientName: string;
  recipientEmail: string;
  purchaserName: string;
  deliveryDate?: string;
}

export function GiftCardsClient({
  giftCards = DEFAULT_SITE_CONFIG.pages.giftCards,
  brand = DEFAULT_SITE_CONFIG.brand,
  settings = DEFAULT_SITE_CONFIG.settings,
  locations = DEFAULT_SITE_CONFIG.locations,
}: GiftCardsClientProps) {
  const themes = giftCards.themes;
  const presets = giftCards.presetAmountsPkr?.length
    ? giftCards.presetAmountsPkr
    : [2000, 3500, 5000, 10000, 25000];
  const feeRate = settings.giftCardFeeRate ?? giftCards.serviceFeeRate ?? 0.05;
  const minPkr = giftCards.minAmountPkr ?? 1000;
  const maxPkr = giftCards.maxAmountPkr ?? 100000;

  const locationList = LOCATION_SLUGS.map((slug) => locations[slug]);
  const branchNamesJoined = locationList.map((loc) => loc.shortName).join(" and ");
  const establishedSubtitle = `EST. ${brand.establishedYear} · ${locationList
    .map((l) => l.shortName.toUpperCase())
    .join(" & ")} ${TEMPLATE_CONFIG.regional.cityRegionLabel.toUpperCase()}`;

  const [selectedThemeId, setSelectedThemeId] = useState<string>(
    themes[0]?.id ?? "gift-card"
  );
  const [selectedPresetPkr, setSelectedPresetPkr] = useState<number | "custom">(
    presets.includes(5000) ? 5000 : presets[0]
  );
  const [customPkr, setCustomPkr] = useState<string>("5000");

  // Purchaser & Recipient
  const [yourName, setYourName] = useState("");
  const [yourEmail, setYourEmail] = useState("");
  const [note, setNote] = useState("");
  const [sendToSelf, setSendToSelf] = useState(false);
  const [theirName, setTheirName] = useState("");
  const [theirEmail, setTheirEmail] = useState("");
  const [nowOrLater, setNowOrLater] = useState<"Deliver Now" | "Deliver Later">(
    "Deliver Now"
  );
  const [deliveryDate, setDeliveryDate] = useState("");

  // Simulated Stripe Card Fields
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("424");
  const [billingPostalCode, setBillingPostalCode] = useState(
    TEMPLATE_CONFIG.regional.postalPlaceholder
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [issuedCard, setIssuedCard] = useState<IssuedGiftCard | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedTheme =
    themes.find((t) => t.id === selectedThemeId) ?? themes[0];

  const amountPkr = useMemo(() => {
    if (selectedPresetPkr !== "custom") return selectedPresetPkr;
    const parsed = Number.parseFloat(customPkr);
    if (Number.isNaN(parsed) || parsed <= 0) return 0;
    return Math.round(parsed);
  }, [selectedPresetPkr, customPkr]);

  const feePkr = Math.round(amountPkr * feeRate);
  const totalPkr = amountPkr + feePkr;

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (amountPkr < minPkr || amountPkr > maxPkr) {
      next.amount = `Please choose an amount between ${formatPkr(minPkr)} and ${formatPkr(maxPkr)}.`;
    }
    if (!yourName.trim()) next.yourName = "Your name is required.";
    if (!yourEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(yourEmail.trim())) {
      next.yourEmail = "Please enter a valid email address.";
    }
    if (!sendToSelf) {
      if (!theirName.trim()) next.theirName = "Recipient name is required.";
      if (
        !theirEmail.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(theirEmail.trim())
      ) {
        next.theirEmail = "Please enter a valid recipient email.";
      }
    }
    if (nowOrLater === "Deliver Later" && !deliveryDate) {
      next.deliveryDate = "Please select a scheduled delivery date.";
    }
    if (cardNumber.replace(/\D/g, "").length < 15) {
      next.cardNumber = "Enter a valid card number.";
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
      next.cardExpiry = "Enter MM/YY.";
    }
    if (cardCvc.replace(/\D/g, "").length < 3) {
      next.cardCvc = "Enter CVC.";
    }
    if (billingPostalCode.trim().length < 5) {
      next.billingPostalCode = "Enter billing postal code.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handlePurchase(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    const recipientName = sendToSelf ? yourName.trim() : theirName.trim();
    const recipientEmail = sendToSelf ? yourEmail.trim() : theirEmail.trim();

    setSubmitting(true);
    try {
      const res = await fetch("/api/gift-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeId: selectedTheme.id,
          amountPkr,
          serviceFeePkr: feePkr,
          totalChargedPkr: totalPkr,
          purchaserName: yourName.trim(),
          purchaserEmail: yourEmail.trim(),
          yourName: yourName.trim(),
          yourEmail: yourEmail.trim(),
          sendToSelf,
          recipientName,
          recipientEmail,
          theirName: recipientName,
          theirEmail: recipientEmail,
          message: note.trim() || undefined,
          note: note.trim() || undefined,
          nowOrLater,
          deliveryDate:
            nowOrLater === "Deliver Later" ? deliveryDate : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(
          data?.error || "Unable to complete gift card purchase. Please try again."
        );
        return;
      }

      const card = data?.giftCard ?? data;
      setIssuedCard({
        code: card?.code || TEMPLATE_CONFIG.identifiers.sampleGiftCardCodes[0],
        themeId: card?.themeId || selectedTheme.id,
        initialAmountPkr: card?.initialAmountPkr ?? amountPkr,
        serviceFeePkr: card?.serviceFeePkr ?? feePkr,
        totalChargedPkr: card?.totalChargedPkr ?? totalPkr,
        recipientName: card?.recipientName ?? recipientName,
        recipientEmail: card?.recipientEmail ?? recipientEmail,
        purchaserName: card?.purchaserName ?? yourName.trim(),
        deliveryDate: card?.deliveryDate,
      });
    } catch {
      setServerError("Network error while issuing your gift card.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unsupported
    }
  }

  return (
    <div className="space-y-8">
      {/* Buy Card / Check Balance Nav Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-full border border-white/15 bg-mercury-ui-tertiary p-1.5">
          <Link
            href="/gift-cards"
            className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-5 py-2.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition"
          >
            <Gift className="h-4 w-4" />
            Buy Card
          </Link>
          <Link
            href="/gift-cards/check"
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-mercury-ui-text-secondary transition hover:text-white"
          >
            <Search className="h-4 w-4" />
            Check Balance
          </Link>
        </div>
      </div>

      {issuedCard ? (
        <div className="mx-auto max-w-2xl rounded-3xl border border-mercury-ui-brand-primary/50 bg-mercury-ui-tertiary p-6 sm:p-10 shadow-2xl">
          <div className="flex items-center gap-3 text-mercury-ui-success">
            <CheckCircle2 className="h-7 w-7" />
            <span className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              E-Gift Card Issued
            </span>
          </div>
          <h2 className="mt-2 font-display text-3xl text-white">
            Your {brand.name} Gift Card is Ready
          </h2>
          <p className="mt-2 text-sm text-mercury-ui-text-secondary">
            {issuedCard.deliveryDate
              ? `Scheduled for email delivery to ${issuedCard.recipientEmail} on ${issuedCard.deliveryDate}.`
              : `Issued for ${issuedCard.recipientName} (${issuedCard.recipientEmail}).`}
          </p>

          <div className="mt-6 max-w-md mx-auto">
            <GiftCardArt
              theme={
                themes.find((t) => t.id === issuedCard.themeId) ?? selectedTheme
              }
              selected
              brandName={brand.name}
              establishedSubtitle={establishedSubtitle}
              amountLabel={formatPkr(issuedCard.initialAmountPkr)}
              codeLabel={issuedCard.code}
            />
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-mercury-ui-brand-primary/40 bg-mercury-ui-primary p-5 sm:flex-row">
            <div>
              <p className="text-xs uppercase tracking-wider text-mercury-ui-text-placeholder">
                Gift Card Code
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-mercury-ui-brand-primary">
                {issuedCard.code}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyCode(issuedCard.code)}
              className="inline-flex items-center gap-2 rounded-full border border-mercury-ui-brand-primary/50 bg-mercury-ui-tertiary px-4 py-2 text-xs font-medium text-white transition hover:bg-mercury-ui-brand-primary hover:text-mercury-ui-brand-accessible-over-primary"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-mercury-ui-success" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Code
                </>
              )}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-mercury-ui-primary p-4 text-center text-sm">
            <div>
              <p className="text-xs text-mercury-ui-text-placeholder">Card Value</p>
              <p className="mt-1 font-medium text-white">
                {formatPkr(issuedCard.initialAmountPkr)}
              </p>
            </div>
            <div>
              <p className="text-xs text-mercury-ui-text-placeholder">
                Service Fee ({Math.round(feeRate * 100)}%)
              </p>
              <p className="mt-1 font-medium text-white">
                {formatPkr(issuedCard.serviceFeePkr)}
              </p>
            </div>
            <div>
              <p className="text-xs text-mercury-ui-text-placeholder">Total Paid</p>
              <p className="mt-1 font-semibold text-mercury-ui-brand-primary">
                {formatPkr(issuedCard.totalChargedPkr)}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIssuedCard(null);
                setNote("");
              }}
              className="rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
            >
              Buy Another Gift Card
            </button>
            <Link
              href="/gift-cards/check"
              className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
            >
              Check Card Balance
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handlePurchase}
          noValidate
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left Column: Live Card Preview & Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="lg:sticky lg:top-24 space-y-6">
              <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6">
                <p className="mb-4 text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
                  Live Card Preview
                </p>
                <GiftCardArt
                  theme={selectedTheme}
                  selected
                  brandName={brand.name}
                  establishedSubtitle={establishedSubtitle}
                  amountLabel={amountPkr > 0 ? formatPkr(amountPkr) : formatPkr(0)}
                />
                {note.trim() && (
                  <div className="mt-4 rounded-xl border border-white/10 bg-mercury-ui-primary p-3.5 text-xs italic text-mercury-ui-text-secondary">
                    &ldquo;{note.trim()}&rdquo;
                  </div>
                )}
              </div>

              {/* Fee Breakdown */}
              <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6">
                <h3 className="font-display text-xl text-white">Order Summary</h3>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between text-mercury-ui-text-secondary">
                    <span>Gift Card Subtotal</span>
                    <span className="text-white font-medium">
                      {formatPkr(amountPkr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-mercury-ui-text-secondary">
                    <span>Service Fee ({Math.round(feeRate * 100)}%)</span>
                    <span className="text-white font-medium">
                      {formatPkr(feePkr)}
                    </span>
                  </div>
                  <div className="border-t border-white/10 pt-3 flex justify-between text-base font-semibold">
                    <span className="text-white">Total</span>
                    <span className="text-mercury-ui-brand-primary">
                      {formatPkr(totalPkr)}
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-xs text-mercury-ui-text-placeholder">
                  Valid for online ordering and dine-in at both{" "}
                  {branchNamesJoined} ({TEMPLATE_CONFIG.regional.cityRegionLabel})
                  branches.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Configuration & Payment */}
          <div className="lg:col-span-7 space-y-6">
            {serverError && (
              <div
                role="alert"
                className="rounded-2xl border border-mercury-ui-danger/40 bg-mercury-ui-danger/10 p-4 text-sm text-mercury-ui-danger"
              >
                {serverError}
              </div>
            )}

            {/* 1. Theme Selector */}
            <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-8">
              <h2 className="font-display text-2xl text-white">
                1. Choose a card design
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {themes.map((theme) => {
                  const isSelected = theme.id === selectedTheme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSelectedThemeId(theme.id)}
                      className="text-left focus:outline-none"
                      aria-pressed={isSelected}
                    >
                      <GiftCardArt
                        theme={theme}
                        selected={isSelected}
                        brandName={brand.name}
                        establishedSubtitle={establishedSubtitle}
                        compact
                      />
                      <p
                        className={`mt-2 text-center text-xs font-medium ${
                          isSelected ? "text-mercury-ui-brand-primary" : "text-mercury-ui-text-placeholder"
                        }`}
                      >
                        {theme.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Amount Selector */}
            <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-8">
              <h2 className="font-display text-2xl text-white">
                2. Select an amount
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {presets.map((pkr) => {
                  const active = selectedPresetPkr === pkr;
                  return (
                    <button
                      key={pkr}
                      type="button"
                      onClick={() => {
                        setSelectedPresetPkr(pkr);
                        setErrors((p) => ({ ...p, amount: "" }));
                      }}
                      className={`rounded-xl border py-3 text-sm font-semibold transition ${
                        active
                          ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary text-mercury-ui-brand-accessible-over-primary"
                          : "border-mercury-ui-border-input/60 bg-mercury-ui-primary text-white hover:border-mercury-ui-brand-primary"
                      }`}
                    >
                      {formatPkr(pkr)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPresetPkr("custom");
                    setErrors((p) => ({ ...p, amount: "" }));
                  }}
                  className={`rounded-xl border py-3 text-sm font-semibold transition ${
                    selectedPresetPkr === "custom"
                      ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary text-mercury-ui-brand-accessible-over-primary"
                      : "border-mercury-ui-border-input/60 bg-mercury-ui-primary text-white hover:border-mercury-ui-brand-primary"
                  }`}
                >
                  Custom
                </button>
              </div>

              {selectedPresetPkr === "custom" && (
                <div className="mt-4 max-w-xs">
                  <label
                    htmlFor="gc-custom-amount"
                    className="mb-1.5 block text-xs text-mercury-ui-text-secondary"
                  >
                    Custom Amount ({formatPkr(minPkr)} – {formatPkr(maxPkr)})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-mercury-ui-text-placeholder">
                      Rs.
                    </span>
                    <input
                      id="gc-custom-amount"
                      type="number"
                      min={minPkr}
                      max={maxPkr}
                      step="100"
                      value={customPkr}
                      onChange={(e) => {
                        setCustomPkr(e.target.value);
                        setErrors((p) => ({ ...p, amount: "" }));
                      }}
                      className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary py-2.5 pl-11 pr-4 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
                    />
                  </div>
                </div>
              )}
              {errors.amount && (
                <p className="mt-2 text-xs text-mercury-ui-danger">{errors.amount}</p>
              )}
            </div>

            {/* 3. Recipient & Delivery Details */}
            <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-white">
                  3. Sender &amp; recipient details
                </h2>
                <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-mercury-ui-primary px-4 py-2 text-xs font-medium text-white">
                  <input
                    type="checkbox"
                    checked={sendToSelf}
                    onChange={(e) => {
                      setSendToSelf(e.target.checked);
                      setErrors((p) => ({
                        ...p,
                        theirName: "",
                        theirEmail: "",
                      }));
                    }}
                    className="accent-mercury-ui-brand-primary"
                  />
                  Send to myself
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gc-your-name" className="mb-1.5 block text-sm text-white">
                    Your Name <span className="text-mercury-ui-brand-primary">*</span>
                  </label>
                  <input
                    id="gc-your-name"
                    type="text"
                    placeholder="Your full name"
                    value={yourName}
                    onChange={(e) => {
                      setYourName(e.target.value);
                      setErrors((p) => ({ ...p, yourName: "" }));
                    }}
                    className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
                  />
                  {errors.yourName && (
                    <p className="mt-1 text-xs text-mercury-ui-danger">{errors.yourName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="gc-your-email" className="mb-1.5 block text-sm text-white">
                    Your Email <span className="text-mercury-ui-brand-primary">*</span>
                  </label>
                  <input
                    id="gc-your-email"
                    type="email"
                    placeholder="you@example.com"
                    value={yourEmail}
                    onChange={(e) => {
                      setYourEmail(e.target.value);
                      setErrors((p) => ({ ...p, yourEmail: "" }));
                    }}
                    className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
                  />
                  {errors.yourEmail && (
                    <p className="mt-1 text-xs text-mercury-ui-danger">{errors.yourEmail}</p>
                  )}
                </div>
              </div>

              {!sendToSelf && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
                  <div>
                    <label htmlFor="gc-their-name" className="mb-1.5 block text-sm text-white">
                      Recipient Name <span className="text-mercury-ui-brand-primary">*</span>
                    </label>
                    <input
                      id="gc-their-name"
                      type="text"
                      placeholder="Recipient full name"
                      value={theirName}
                      onChange={(e) => {
                        setTheirName(e.target.value);
                        setErrors((p) => ({ ...p, theirName: "" }));
                      }}
                      className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
                    />
                    {errors.theirName && (
                      <p className="mt-1 text-xs text-mercury-ui-danger">{errors.theirName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="gc-their-email" className="mb-1.5 block text-sm text-white">
                      Recipient Email <span className="text-mercury-ui-brand-primary">*</span>
                    </label>
                    <input
                      id="gc-their-email"
                      type="email"
                      placeholder="recipient@example.com"
                      value={theirEmail}
                      onChange={(e) => {
                        setTheirEmail(e.target.value);
                        setErrors((p) => ({ ...p, theirEmail: "" }));
                      }}
                      className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
                    />
                    {errors.theirEmail && (
                      <p className="mt-1 text-xs text-mercury-ui-danger">{errors.theirEmail}</p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="gc-note" className="mb-1.5 block text-sm text-white">
                  Personal Note (optional)
                </label>
                <textarea
                  id="gc-note"
                  rows={2}
                  maxLength={250}
                  placeholder={`Enjoy a royal feast on us at ${brand.name}!`}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-2.5 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
                />
              </div>

              {/* Deliver Now / Deliver Later */}
              <div>
                <label className="mb-2 block text-sm font-medium text-white">
                  Delivery Timing
                </label>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  {(["Deliver Now", "Deliver Later"] as const).map((opt) => {
                    const active = nowOrLater === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setNowOrLater(opt);
                          setErrors((p) => ({ ...p, deliveryDate: "" }));
                        }}
                        className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-4 text-sm font-medium transition ${
                          active
                            ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary/15 text-mercury-ui-brand-primary"
                            : "border-mercury-ui-border-input/60 bg-mercury-ui-primary text-mercury-ui-text-secondary hover:border-mercury-ui-border-input-focused"
                        }`}
                      >
                        {opt === "Deliver Now" ? (
                          <Send className="h-4 w-4" />
                        ) : (
                          <Calendar className="h-4 w-4" />
                        )}
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {nowOrLater === "Deliver Later" && (
                  <div className="mt-3 max-w-xs">
                    <label
                      htmlFor="gc-delivery-date"
                      className="mb-1 block text-xs text-mercury-ui-text-secondary"
                    >
                      Scheduled Delivery Date
                    </label>
                    <input
                      id="gc-delivery-date"
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => {
                        setDeliveryDate(e.target.value);
                        setErrors((p) => ({ ...p, deliveryDate: "" }));
                      }}
                      className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-3.5 py-2.5 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
                    />
                    {errors.deliveryDate && (
                      <p className="mt-1 text-xs text-mercury-ui-danger">
                        {errors.deliveryDate}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 4. Simulated Stripe-Style Payment Form */}
            <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-white flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-mercury-ui-brand-primary" />
                  4. Payment Details
                </h2>
                <span className="inline-flex items-center gap-1 text-xs text-mercury-ui-text-placeholder">
                  <Lock className="h-3.5 w-3.5 text-mercury-ui-success" />
                  Encrypted Checkout
                </span>
              </div>

              <div>
                <label htmlFor="gc-card-num" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                  Card Number
                </label>
                <input
                  id="gc-card-num"
                  type="text"
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) => {
                    setCardNumber(formatCardNumber(e.target.value));
                    setErrors((p) => ({ ...p, cardNumber: "" }));
                  }}
                  className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 font-mono text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
                />
                {errors.cardNumber && (
                  <p className="mt-1 text-xs text-mercury-ui-danger">{errors.cardNumber}</p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="gc-exp" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                    Expiry
                  </label>
                  <input
                    id="gc-exp"
                    type="text"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => {
                      setCardExpiry(formatExpiry(e.target.value));
                      setErrors((p) => ({ ...p, cardExpiry: "" }));
                    }}
                    className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-3.5 py-2.5 font-mono text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
                  />
                  {errors.cardExpiry && (
                    <p className="mt-1 text-xs text-mercury-ui-danger">{errors.cardExpiry}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="gc-cvc" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                    CVC
                  </label>
                  <input
                    id="gc-cvc"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvc}
                    onChange={(e) => {
                      setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4));
                      setErrors((p) => ({ ...p, cardCvc: "" }));
                    }}
                    className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-3.5 py-2.5 font-mono text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
                  />
                  {errors.cardCvc && (
                    <p className="mt-1 text-xs text-mercury-ui-danger">{errors.cardCvc}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="gc-zip" className="mb-1.5 block text-xs text-mercury-ui-text-secondary">
                    Billing Postal Code
                  </label>
                  <input
                    id="gc-zip"
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    value={billingPostalCode}
                    onChange={(e) => {
                      setBillingPostalCode(e.target.value.replace(/[^\d-]/g, ""));
                      setErrors((p) => ({ ...p, billingPostalCode: "" }));
                    }}
                    className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-3.5 py-2.5 font-mono text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
                  />
                  {errors.billingPostalCode && (
                    <p className="mt-1 text-xs text-mercury-ui-danger">{errors.billingPostalCode}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary py-4 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Gift Card...
                  </>
                ) : (
                  `Purchase Gift Card · ${formatPkr(totalPkr)}`
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
