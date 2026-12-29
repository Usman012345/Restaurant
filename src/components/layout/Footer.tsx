"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ChevronDown, Lock } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import type { NavLink } from "@/types/site";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.7 22.7 0 0 0 14.31 4c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.15 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
    </svg>
  );
}

function AppleBadgeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current shrink-0" aria-hidden="true">
      <path d="M16.37 12.63c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.46-1.6-2.99-1.62-1.26-.13-2.48.75-3.12.75-.65 0-1.64-.73-2.7-.71-1.38.02-2.66.81-3.37 2.05-1.45 2.5-.37 6.2 1.03 8.23.69.99 1.5 2.1 2.57 2.06 1.04-.04 1.43-.67 2.68-.67 1.25 0 1.6.67 2.69.65 1.11-.02 1.81-1 2.49-2 .79-1.15 1.11-2.27 1.13-2.33-.03-.01-2.12-.81-2.14-3.31ZM14.32 6.57c.57-.7.96-1.66.85-2.63-.82.03-1.83.55-2.42 1.24-.52.6-.98 1.58-.86 2.51.92.07 1.86-.46 2.43-1.12Z" />
    </svg>
  );
}

function PlayStoreBadgeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current shrink-0" aria-hidden="true">
      <path d="M4.2 3.1a1.4 1.4 0 0 0-.7 1.22v15.36c0 .5.27.97.7 1.22l8.53-8.9L4.2 3.1Zm9.63 7.8 2.43-2.54-10.3-5.8 7.87 8.34Zm0 2.2-7.87 8.34 10.3-5.8-2.43-2.54Zm3.65-1.4-2.56 1.44 2.56 1.44 2.32-1.31a1.05 1.05 0 0 0 0-1.83l-2.32-1.31Z" />
    </svg>
  );
}

function BrandMarkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 text-mercury-ui-brand-primary animate-spin-and-shift"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer() {
  const { config } = useSite();
  const { footer, brand, header } = config;

  // Flatten header navLinks into the 10 primary links for the 3-column grid
  const primaryTenLinks = useMemo(() => {
    const out: NavLink[] = [];
    for (const item of header.navLinks) {
      if (item.children && item.children.length > 0) {
        out.push(...item.children);
      } else {
        out.push(item);
      }
    }
    return out.slice(0, 10);
  }, [header.navLinks]);

  return (
    <footer className="border-t border-white/10 bg-mercury-ui-primary text-mercury-ui-text-primary">
      <div className="mx-auto max-w-section-content px-4 py-14 md:px-8 md:py-16">
        {/* Top Grid: Logo + 10 Links + App Download / Social */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Monogram & Social */}
          <div className="lg:col-span-3 flex flex-col items-start gap-6">
            <Link href="/" aria-label={brand.name}>
              <img
                src={brand.goldLogoUrl}
                alt={brand.name}
                className="h-14 w-auto object-contain"
              />
            </Link>

            <div className="flex items-center gap-3">
              <a
                href={footer.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${brand.name} on Facebook`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-mercury-ui-text-primary hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
              >
                <FacebookIcon />
              </a>
              <a
                href={footer.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${brand.name} on Instagram`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-mercury-ui-text-primary hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary transition-colors"
              >
                <InstagramIcon />
              </a>
            </div>
          </div>

          {/* 10 Primary Links in a 3-column Grid */}
          <div className="lg:col-span-5">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-mercury-ui-text-placeholder">
              Explore
            </h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3.5">
              {primaryTenLinks.map((link) => (
                <li key={`footer-${link.id}`}>
                  <Link
                    href={link.href}
                    className="text-sm text-mercury-ui-text-secondary hover:text-mercury-ui-brand-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* App QR Code & Store Badges */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/10 bg-mercury-ui-tertiary p-5">
              <div className="flex items-start gap-4">
                <div className="shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                  <img
                    src={footer.qrCodeUrl}
                    alt={`Scan to download the ${brand.name} app`}
                    className="h-20 w-20 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg text-white">
                    {footer.appHeadline}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-mercury-ui-text-secondary">
                    {footer.appDescription}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a
                  href={footer.appStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-white hover:border-mercury-ui-brand-primary transition-colors"
                >
                  <AppleBadgeIcon />
                  <div className="leading-tight">
                    <span className="block text-[10px] text-mercury-ui-text-secondary">
                      Download on the
                    </span>
                    <span className="block text-xs font-semibold">App Store</span>
                  </div>
                </a>

                <a
                  href={footer.googlePlayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-white hover:border-mercury-ui-brand-primary transition-colors"
                >
                  <PlayStoreBadgeIcon />
                  <div className="leading-tight">
                    <span className="block text-[10px] text-mercury-ui-text-secondary">
                      Get it on
                    </span>
                    <span className="block text-xs font-semibold">Google Play</span>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Food & Drinks SEO Accordions */}
        <div className="mt-12 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 md:grid-cols-2">
          <details className="group rounded-xl border border-white/10 bg-mercury-ui-tertiary/60 px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-mercury-ui-text-primary [&::-webkit-details-marker]:hidden">
              <span>Food</span>
              <ChevronDown className="h-4 w-4 text-mercury-ui-text-secondary transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-3">
              {footer.foodLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-xs text-mercury-ui-text-secondary hover:text-mercury-ui-brand-primary transition-colors underline underline-offset-4 decoration-white/20"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>

          <details className="group rounded-xl border border-white/10 bg-mercury-ui-tertiary/60 px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-mercury-ui-text-primary [&::-webkit-details-marker]:hidden">
              <span>Drinks</span>
              <ChevronDown className="h-4 w-4 text-mercury-ui-text-secondary transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-3">
              {footer.drinksLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-xs text-mercury-ui-text-secondary hover:text-mercury-ui-brand-primary transition-colors underline underline-offset-4 decoration-white/20"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </div>

        {/* Bottom Legal, Copyright + Discreet Admin Button, Powered-by Badge */}
        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-mercury-ui-text-secondary md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="inline-flex items-center gap-2">
              <span>{footer.copyrightText}</span>
              <Link
                href="/admin"
                aria-label="Admin Portal"
                title="Admin"
                className="inline-flex items-center justify-center opacity-25 hover:opacity-80 focus:opacity-100 transition-opacity text-mercury-ui-text-secondary"
              >
                <Lock className="h-[14px] w-[14px]" strokeWidth={1.75} />
              </Link>
            </div>

            <span className="hidden sm:inline text-white/20">·</span>

            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {footer.legalLinks.map((legal) => (
                <li key={legal.href}>
                  <Link
                    href={legal.href}
                    className="hover:text-white transition-colors"
                  >
                    {legal.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <a
            href={footer.poweredByUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-mercury-ui-text-secondary hover:border-mercury-ui-brand-primary/40 hover:text-white transition-colors"
          >
            <BrandMarkIcon />
            <span>{footer.poweredByText}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
