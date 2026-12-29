"use client";

import React from "react";
import type { GiftCardTheme } from "@/types/site";

interface GiftCardArtProps {
  theme: GiftCardTheme;
  selected?: boolean;
  amountLabel?: string;
  codeLabel?: string;
  brandName?: string;
  establishedSubtitle?: string;
  compact?: boolean;
  className?: string;
}

export function GiftCardArt({
  theme,
  selected = true,
  amountLabel,
  codeLabel,
  brandName = "Shahi Darbar",
  establishedSubtitle = "EST. 1998 · GULBERG & DHA LAHORE",
  compact = false,
  className = "",
}: GiftCardArtProps) {
  const accent = theme.accentColor || "#D49653";
  const bg = theme.bgColor || "#1A1A1A";

  const stateClasses = selected
    ? "opacity-100 grayscale-0 scale-[1.02] border-[#D49653] ring-2 ring-[#D49653]/40 shadow-xl shadow-[#D49653]/15"
    : "opacity-70 grayscale hover:opacity-90 hover:grayscale-0 border-white/15";

  return (
    <div
      className={`relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl border transition-all duration-300 ${stateClasses} ${className}`}
      style={{ backgroundColor: bg }}
    >
      {/* Custom SVG Art per Theme */}
      {theme.pattern === "royal" && (
        <svg
          viewBox="0 0 400 252"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`royal-glow-${theme.id}`} cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
              <stop offset="100%" stopColor={bg} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="252" fill={`url(#royal-glow-${theme.id})`} />
          {/* Ornate Mughal arch frame */}
          <path
            d="M36 236 V112 C36 68 95 44 200 22 C305 44 364 68 364 112 V236 Z"
            fill="none"
            stroke={accent}
            strokeOpacity="0.38"
            strokeWidth="1.5"
          />
          <path
            d="M48 228 V116 C48 78 102 56 200 36 C298 56 352 78 352 116 V228 Z"
            fill="none"
            stroke={accent}
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          {/* Lotus chandelier crown */}
          <g transform="translate(200, 74)" stroke={accent} fill="none" strokeWidth="1.4">
            <path d="M0 -24 C8 -10 10 4 0 14 C-10 4 -8 -10 0 -24 Z" fill={accent} fillOpacity="0.2" />
            <path d="M-24 -6 C-12 -8 -4 2 0 14 C-12 12 -22 4 -24 -6 Z" />
            <path d="M24 -6 C12 -8 4 2 0 14 C12 12 22 4 24 -6 Z" />
            <circle cx="0" cy="-30" r="2.5" fill={accent} />
          </g>
          {/* Corner filigree */}
          <circle cx="24" cy="24" r="3" fill={accent} fillOpacity="0.45" />
          <circle cx="376" cy="24" r="3" fill={accent} fillOpacity="0.45" />
          <circle cx="24" cy="228" r="3" fill={accent} fillOpacity="0.45" />
          <circle cx="376" cy="228" r="3" fill={accent} fillOpacity="0.45" />
        </svg>
      )}

      {theme.pattern === "birthday" && (
        <svg
          viewBox="0 0 400 252"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`bday-glow-${theme.id}`} cx="75%" cy="30%" r="65%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.32" />
              <stop offset="100%" stopColor={bg} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="252" fill={`url(#bday-glow-${theme.id})`} />
          {/* Festive starbursts & sparkler confetti */}
          <g stroke={accent} strokeWidth="1.4" strokeLinecap="round">
            <path d="M312 44 V72 M298 58 H326 M302 48 L322 68 M322 48 L302 68" strokeOpacity="0.7" />
            <path d="M84 62 V78 M76 70 H92" strokeOpacity="0.5" />
            <path d="M342 150 V170 M332 160 H352" strokeOpacity="0.45" />
          </g>
          {/* Golden diya / celebration lamp */}
          <g transform="translate(310, 128)" fill="none" stroke={accent}>
            <path
              d="M0 -28 C6 -16 8 -6 0 0 C-8 -6 -6 -16 0 -28 Z"
              fill={accent}
              fillOpacity="0.65"
            />
            <path
              d="M-28 8 C-18 26 18 26 28 8 Z"
              fill={accent}
              fillOpacity="0.2"
              strokeWidth="1.5"
            />
          </g>
          {/* Confetti dots */}
          <circle cx="52" cy="180" r="3" fill={accent} fillOpacity="0.4" />
          <circle cx="140" cy="40" r="2.5" fill={accent} fillOpacity="0.5" />
          <circle cx="245" cy="52" r="3" fill={accent} fillOpacity="0.45" />
          <circle cx="268" cy="195" r="2.5" fill={accent} fillOpacity="0.4" />
          <rect x="20" y="20" width="360" height="212" rx="14" fill="none" stroke={accent} strokeOpacity="0.22" />
        </svg>
      )}

      {theme.pattern === "holidays" && (
        <svg
          viewBox="0 0 400 252"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`hol-glow-${theme.id}`} cx="28%" cy="30%" r="70%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.26" />
              <stop offset="100%" stopColor={bg} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="252" fill={`url(#hol-glow-${theme.id})`} />
          {/* Geometric mandala snowflake / star */}
          <g transform="translate(308, 90)" stroke={accent} fill="none" strokeWidth="1.3" strokeOpacity="0.65">
            <circle cx="0" cy="0" r="42" strokeOpacity="0.22" strokeDasharray="4 4" />
            <circle cx="0" cy="0" r="24" strokeOpacity="0.35" />
            <path d="M0 -46 V46 M-46 0 H46 M-32 -32 L32 32 M32 -32 L-32 32" />
            <polygon points="0,-16 5,-5 16,0 5,5 0,16 -5,5 -16,0 -5,-5" fill={accent} fillOpacity="0.3" />
          </g>
          {/* Ornamental border garland */}
          <path
            d="M24 38 Q110 64 200 38 T376 38"
            fill="none"
            stroke={accent}
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          <rect x="18" y="18" width="364" height="216" rx="14" fill="none" stroke={accent} strokeOpacity="0.25" />
        </svg>
      )}

      {theme.pattern === "thankyou" && (
        <svg
          viewBox="0 0 400 252"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`ty-glow-${theme.id}`} cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.25" />
              <stop offset="100%" stopColor={bg} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="252" fill={`url(#ty-glow-${theme.id})`} />
          {/* Botanical lotus & paisley flourish */}
          <g transform="translate(302, 114)" stroke={accent} fill="none" strokeWidth="1.4" strokeOpacity="0.65">
            <path d="M0 -36 C16 -18 16 14 0 30 C-16 14 -16 -18 0 -36 Z" fill={accent} fillOpacity="0.16" />
            <path d="M-34 -12 C-16 -18 -4 -2 0 30 C-18 24 -32 8 -34 -12 Z" />
            <path d="M34 -12 C16 -18 4 -2 0 30 C18 24 32 8 34 -12 Z" />
            <path d="M-46 36 Q0 46 46 36" strokeOpacity="0.4" />
          </g>
          <rect x="20" y="20" width="360" height="212" rx="14" fill="none" stroke={accent} strokeOpacity="0.28" strokeDasharray="6 3" />
        </svg>
      )}

      {/* Card Typography Overlay */}
      <div className={`relative z-10 flex h-full flex-col justify-between ${compact ? "p-3.5" : "p-5 sm:p-6"}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p
              className={`font-semibold uppercase tracking-[0.24em] ${
                compact ? "text-[9px]" : "text-[11px]"
              }`}
              style={{ color: accent }}
            >
              {brandName}
            </p>
            {!compact && (
              <p className="text-[10px] tracking-widest text-white/60">
                {establishedSubtitle}
              </p>
            )}
          </div>
          {amountLabel && (
            <span
              className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                compact ? "text-[10px]" : "text-xs"
              }`}
              style={{
                borderColor: `${accent}66`,
                color: accent,
                backgroundColor: "rgba(0,0,0,0.45)",
              }}
            >
              {amountLabel}
            </span>
          )}
        </div>

        <div>
          <p
            className={`font-display text-white ${
              compact ? "text-sm sm:text-base" : "text-2xl sm:text-3xl"
            }`}
          >
            {theme.headline || theme.name}
          </p>
          {codeLabel ? (
            <p className="mt-1 font-mono text-xs tracking-wider text-white/85">
              {codeLabel}
            </p>
          ) : (
            !compact && (
              <p className="mt-1 text-xs text-white/70">
                E-Gift Card · Redeemable Dine-In &amp; Online
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
