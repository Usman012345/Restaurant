"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Gift, Loader2, Search, XCircle } from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { formatPkr } from "@/lib/format";
import type {
  BrandConfig,
  GiftCardRecord,
  GiftCardsPageConfig,
  LocationConfig,
  LocationSlug,
} from "@/types/site";
import { GiftCardArt } from "./GiftCardArt";

interface GiftCardCheckClientProps {
  giftCards?: GiftCardsPageConfig;
  brand?: BrandConfig;
  locations?: Record<LocationSlug, LocationConfig>;
}

const SAMPLE_CODES = TEMPLATE_CONFIG.identifiers.sampleGiftCardCodes;

export function GiftCardCheckClient({
  giftCards = DEFAULT_SITE_CONFIG.pages.giftCards,
  brand = DEFAULT_SITE_CONFIG.brand,
  locations = DEFAULT_SITE_CONFIG.locations,
}: GiftCardCheckClientProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GiftCardRecord | null>(null);

  const locationList = LOCATION_SLUGS.map((slug) => locations[slug]);
  const establishedSubtitle = `EST. ${brand.establishedYear} · ${locationList
    .map((l) => l.shortName.toUpperCase())
    .join(" & ")} ${TEMPLATE_CONFIG.regional.cityRegionLabel.toUpperCase()}`;

  async function lookupCode(codeToCheck: string) {
    const trimmed = codeToCheck.trim().toUpperCase();
    if (!trimmed) {
      setError(`Please enter a gift card code (e.g. ${SAMPLE_CODES[0]}).`);
      return;
    }

    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/gift-cards/balance?code=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          data?.error ||
            `No active gift card found for code "${trimmed}". Please double-check the code and try again.`
        );
        return;
      }

      const card: GiftCardRecord = data?.giftCard ?? data;
      setResult(card);
    } catch {
      setError("Network error while checking gift card balance.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    lookupCode(cardNumber);
  }

  const matchedTheme =
    giftCards.themes.find((t) => t.id === result?.themeId) ??
    giftCards.themes[0];

  return (
    <div className="space-y-8">
      {/* Buy Card / Check Balance Nav Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-full border border-white/15 bg-mercury-ui-tertiary p-1.5">
          <Link
            href="/gift-cards"
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-mercury-ui-text-secondary transition hover:text-white"
          >
            <Gift className="h-4 w-4" />
            Buy Card
          </Link>
          <Link
            href="/gift-cards/check"
            className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-5 py-2.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition"
          >
            <Search className="h-4 w-4" />
            Check Balance
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-10 shadow-2xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
            {brand.name} E-Gift Cards
          </p>
          <h2 className="mt-2 font-display text-3xl text-white">
            Check your balance
          </h2>
          <p className="mt-2 text-sm text-mercury-ui-text-secondary">
            Enter your gift card code below to view your remaining balance and
            card status.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="gc-check-code"
              className="mb-2 block text-sm font-medium text-white"
            >
              Gift Card Number / Code
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="gc-check-code"
                type="text"
                placeholder={`${TEMPLATE_CONFIG.identifiers.giftCardPrefix}-XXXX-XXXX`}
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(e.target.value.toUpperCase());
                  setError(null);
                }}
                className="flex-1 rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3.5 font-mono text-base tracking-wider text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  "Check Balance"
                )}
              </button>
            </div>
          </div>

          {/* Clickable Sample Codes Hint */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-mercury-ui-text-placeholder">
            <span>Sample test codes:</span>
            {SAMPLE_CODES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setCardNumber(sample);
                  lookupCode(sample);
                }}
                className="rounded-full border border-mercury-ui-brand-primary/40 bg-mercury-ui-primary px-3 py-1 font-mono text-xs text-mercury-ui-brand-primary transition hover:bg-mercury-ui-brand-primary hover:text-mercury-ui-brand-accessible-over-primary"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-2xl border border-mercury-ui-danger/40 bg-mercury-ui-danger/10 p-4 text-sm text-mercury-ui-danger"
          >
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="mt-8 space-y-6 border-t border-white/10 pt-6">
            <div className="mx-auto max-w-sm">
              <GiftCardArt
                theme={matchedTheme}
                selected
                brandName={brand.name}
                establishedSubtitle={establishedSubtitle}
                amountLabel={formatPkr(result.balancePkr)}
                codeLabel={result.code}
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-mercury-ui-primary p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-mercury-ui-text-placeholder">
                    Available Balance
                  </p>
                  <p className="mt-1 font-display text-4xl text-mercury-ui-brand-primary">
                    {formatPkr(result.balancePkr)}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                    result.active
                      ? "bg-mercury-ui-success/15 text-mercury-ui-success"
                      : "bg-mercury-ui-danger/15 text-mercury-ui-danger"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {result.active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-mercury-ui-text-placeholder">Original Value</p>
                  <p className="mt-0.5 text-white">
                    {formatPkr(result.initialAmountPkr)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-mercury-ui-text-placeholder">Card Code</p>
                  <p className="mt-0.5 font-mono text-white">{result.code}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {locationList.map((loc, idx) => (
                <Link
                  key={loc.slug}
                  href={`/menu/${loc.slug}`}
                  className={
                    idx === 0
                      ? "rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
                      : "rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
                  }
                >
                  Redeem on {loc.shortName} Order
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
