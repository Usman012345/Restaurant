"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, ShoppingBag, User } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import type { NavLink } from "@/types/site";

export interface NavbarProps {
  transparentOnTop?: boolean;
}

function formatUserLabel(phone?: string, name?: string): string {
  if (name && name.trim()) return name.trim().split(" ")[0];
  if (!phone) return "Account";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("92")) {
    return `+92 ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  }
  if (digits.length === 10) {
    return `+92 ${digits.slice(0, 3)} ${digits.slice(3)}`;
  }
  return phone;
}

export function Navbar({ transparentOnTop }: NavbarProps) {
  const pathname = usePathname() || "/";
  const {
    config,
    cart,
    user,
    setCartOpen,
    isMobileMenuOpen,
    setMobileMenuOpen,
  } = useSite();

  const isMenuRoute = pathname.startsWith("/menu");
  const isTransparentEnabled =
    transparentOnTop !== undefined ? transparentOnTop : pathname === "/";

  const [isScrolled, setIsScrolled] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  // Track scroll position to toggle transparent -> solid header
  useEffect(() => {
    const updateScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  // Close dropdown & drawer on route change
  useEffect(() => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

  // Click outside & Escape close for More dropdown and mobile drawer
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [setMobileMenuOpen]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  // Split nav links for desktop, tablet collapse, and mobile flat list
  const { primaryLinks, moreItem, allFlattenedLinks } = useMemo(() => {
    const links = config.header.navLinks;
    const more = links.find((l) => l.children && l.children.length > 0) ?? null;
    const topLevel = links.filter((l) => !l.children || l.children.length === 0);
    const flattened: NavLink[] = [];
    for (const link of links) {
      if (link.children && link.children.length > 0) {
        flattened.push(...link.children);
      } else {
        flattened.push(link);
      }
    }
    return { primaryLinks: topLevel, moreItem: more, allFlattenedLinks: flattened };
  }, [config.header.navLinks]);

  const showTransparent = isTransparentEnabled && !isScrolled && !isMobileMenuOpen;
  const isSolid = !showTransparent;
  const logoSrc = showTransparent
    ? config.brand.whiteLogoUrl
    : config.brand.goldLogoUrl;

  const cartItemCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items]
  );

  const userDisplay = user
    ? `${formatUserLabel(user.phone, user.name)} · ${user.pointsBalance} pts`
    : null;

  return (
    <>
      <header
        data-show-transparent={isTransparentEnabled ? "true" : "false"}
        data-solid={isSolid ? "true" : "false"}
        style={{ top: "var(--announcement-height, 0px)" }}
        className={[
          isTransparentEnabled ? "fixed inset-x-0" : "sticky",
          "z-50 w-full transition-colors duration-300",
          isSolid
            ? "bg-mercury-ui-primary border-b border-white/10"
            : "bg-transparent",
        ].join(" ")}
      >
        <div className="mx-auto flex h-16 md:h-[80px] max-w-[1440px] items-center justify-between px-4 md:px-8">
          {/* =========================================================
              MOBILE HEADER (< md)
             ========================================================= */}
          {isMenuRoute ? (
            <div className="flex w-full items-center justify-between md:hidden">
              <Link href="/" className="flex items-center py-1" aria-label={config.brand.name}>
                <img
                  src={config.brand.goldLogoUrl}
                  alt={config.brand.name}
                  className="h-9 w-auto object-contain"
                />
              </Link>

              <div className="flex items-center gap-2.5">
                <Link
                  href={user ? "/login" : config.header.signInHref}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-mercury-ui-text-primary hover:bg-white/10 transition-colors"
                >
                  <User className="h-3.5 w-3.5 text-mercury-ui-brand-primary" />
                  <span>{user ? `${user.pointsBalance} pts` : config.header.signInLabel}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  aria-label="Open cart"
                  className="relative inline-flex items-center gap-1.5 rounded-full bg-mercury-ui-brand-primary px-3.5 py-1.5 text-xs font-semibold text-mercury-ui-brand-accessible-over-primary hover:bg-mercury-ui-brand-light transition-colors"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Cart</span>
                  {cartItemCount > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-black/80 px-1 text-[10px] font-bold text-white">
                      {cartItemCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="relative flex w-full items-center justify-between md:hidden">
              {/* Animated 3-bar hamburger */}
              <button
                type="button"
                aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
                className="relative z-[60] flex h-10 w-10 flex-col items-center justify-center gap-[6px] rounded-full text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-mercury-ui-brand-primary"
              >
                <span
                  className={[
                    "block h-[2px] w-6 rounded-full bg-current transition-all duration-300",
                    isMobileMenuOpen ? "translate-y-[8px] rotate-45" : "",
                  ].join(" ")}
                />
                <span
                  className={[
                    "block h-[2px] rounded-full bg-current transition-all duration-300",
                    isMobileMenuOpen ? "w-0 opacity-0" : "w-6 opacity-100",
                  ].join(" ")}
                />
                <span
                  className={[
                    "block h-[2px] w-6 rounded-full bg-current transition-all duration-300",
                    isMobileMenuOpen ? "-translate-y-[8px] -rotate-45" : "",
                  ].join(" ")}
                />
              </button>

              {/* Centered Brand Logo */}
              <Link
                href="/"
                aria-label={config.brand.name}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <img
                  src={logoSrc}
                  alt={config.brand.name}
                  className="h-10 w-auto object-contain transition-opacity duration-300"
                />
              </Link>

              {/* Compact Menu Pill */}
              <Link
                href={`/menu/${config.homepage.ourLocations.defaultLocation}`}
                className="inline-flex items-center rounded-full bg-mercury-ui-brand-primary px-3.5 py-1.5 text-xs font-semibold text-mercury-ui-brand-accessible-over-primary hover:bg-mercury-ui-brand-light transition-colors"
              >
                Menu
              </Link>
            </div>
          )}

          {/* =========================================================
              DESKTOP & TABLET HEADER (>= md)
             ========================================================= */}
          <div className="hidden w-full items-center justify-between md:flex">
            {/* Left: Brand Logo + Primary Navigation */}
            <div className="flex items-center gap-6 lg:gap-8">
              <Link
                href="/"
                aria-label={config.brand.name}
                className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-mercury-ui-brand-primary rounded"
              >
                <img
                  src={logoSrc}
                  alt={config.brand.name}
                  className="h-10 lg:h-11 w-auto object-contain transition-opacity duration-300"
                />
              </Link>

              <nav aria-label="Primary navigation" className="flex items-center gap-5 lg:gap-6">
                {primaryLinks.map((link, idx) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href.startsWith("/menu") && pathname.startsWith("/menu"));
                  // Tablet (md..lg): keep first 2 links visible; collapse Catering, Reservations, Our Story into More
                  const collapseOnTablet = idx >= 2 ? "hidden lg:inline-flex" : "inline-flex";

                  return (
                    <Link
                      key={link.id}
                      href={link.href}
                      className={[
                        collapseOnTablet,
                        "items-center whitespace-nowrap text-sm font-medium transition-colors duration-200",
                        isActive
                          ? "text-mercury-ui-brand-primary"
                          : "text-mercury-ui-text-primary hover:text-mercury-ui-brand-primary",
                      ].join(" ")}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                {moreItem && (
                  <div ref={moreRef} className="relative">
                    <button
                      type="button"
                      aria-expanded={moreOpen}
                      aria-haspopup="menu"
                      onClick={() => setMoreOpen((prev) => !prev)}
                      className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-mercury-ui-text-primary hover:text-mercury-ui-brand-primary transition-colors duration-200 focus:outline-none"
                    >
                      <span>{moreItem.label}</span>
                      <ChevronDown
                        className={[
                          "h-4 w-4 transition-transform duration-200",
                          moreOpen ? "rotate-180" : "",
                        ].join(" ")}
                      />
                    </button>

                    {moreOpen && (
                      <div
                        role="menu"
                        style={{ animation: "dropdown-pop 100ms ease-out forwards" }}
                        className="absolute left-0 top-full mt-3 w-56 origin-top rounded-2xl border border-white/10 bg-mercury-ui-tertiary p-2 shadow-2xl mercury-popover-shadow z-50"
                      >
                        {/* Collapsed tablet links shown only below lg */}
                        {primaryLinks.slice(2).map((link) => (
                          <Link
                            key={`tablet-${link.id}`}
                            href={link.href}
                            role="menuitem"
                            onClick={() => setMoreOpen(false)}
                            className="flex lg:hidden w-full items-center rounded-xl px-3.5 py-2.5 text-sm text-mercury-ui-text-primary hover:bg-white/10 hover:text-mercury-ui-brand-primary transition-colors"
                          >
                            {link.label}
                          </Link>
                        ))}
                        {primaryLinks.length > 2 && (
                          <div className="my-1 border-t border-white/10 lg:hidden" />
                        )}

                        {moreItem.children?.map((child) => {
                          const childActive = pathname === child.href;
                          return (
                            <Link
                              key={child.id}
                              href={child.href}
                              role="menuitem"
                              onClick={() => setMoreOpen(false)}
                              className={[
                                "flex w-full items-center rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                                childActive
                                  ? "bg-white/10 text-mercury-ui-brand-primary font-medium"
                                  : "text-mercury-ui-text-primary hover:bg-white/10 hover:text-mercury-ui-brand-primary",
                              ].join(" ")}
                            >
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </nav>
            </div>

            {/* Right: Sign in + Cart (on /menu/*) + Order online CTA */}
            <div className="flex items-center gap-4">
              {userDisplay ? (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-mercury-ui-text-primary hover:bg-white/10 transition-colors"
                >
                  <User className="h-4 w-4 text-mercury-ui-brand-primary" />
                  <span>{userDisplay}</span>
                </Link>
              ) : (
                <Link
                  href={config.header.signInHref}
                  className="text-sm font-medium text-mercury-ui-text-primary hover:text-mercury-ui-brand-primary transition-colors whitespace-nowrap"
                >
                  {config.header.signInLabel}
                </Link>
              )}

              {isMenuRoute && (
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  aria-label="Open cart"
                  className="relative inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-mercury-ui-text-primary hover:bg-white/15 transition-colors"
                >
                  <ShoppingBag className="h-4 w-4 text-mercury-ui-brand-primary" />
                  <span>Cart</span>
                  {cartItemCount > 0 && (
                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-mercury-ui-brand-primary px-1.5 text-xs font-bold text-mercury-ui-brand-accessible-over-primary">
                      {cartItemCount}
                    </span>
                  )}
                </button>
              )}

              <Link
                href={config.header.orderCtaHref}
                className="inline-flex items-center gap-1 rounded-full bg-mercury-ui-brand-primary px-5 py-2.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary hover:bg-mercury-ui-brand-light transition-colors whitespace-nowrap"
              >
                <span>{config.header.orderCtaLabel}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* =========================================================
          MOBILE FULL-SCREEN OVERLAY DRAWER (#mobile-menu)
         ========================================================= */}
      {!isMenuRoute && isMobileMenuOpen && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          style={{ top: "calc(64px + var(--announcement-height, 0px))" }}
          className="fixed inset-x-0 bottom-0 z-40 flex flex-col justify-between overflow-y-auto bg-mercury-ui-primary px-6 py-6 md:hidden animate-silk-dialog-enter"
        >
          <div className="flex flex-col space-y-1">
            {allFlattenedLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={`mobile-${link.id}`}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={[
                    "flex items-center justify-between border-b border-white/10 py-3.5 text-lg font-medium transition-colors",
                    active
                      ? "text-mercury-ui-brand-primary"
                      : "text-mercury-ui-text-primary hover:text-mercury-ui-brand-primary",
                  ].join(" ")}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 opacity-50" />
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-3 pb-4">
            <Link
              href={config.header.signInHref}
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-base font-medium text-mercury-ui-text-primary hover:bg-white/10 transition-colors"
            >
              <User className="h-4 w-4 text-mercury-ui-brand-primary" />
              <span>{userDisplay ?? config.header.signInLabel}</span>
            </Link>

            <Link
              href={config.header.orderCtaHref}
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-mercury-ui-brand-primary px-5 py-3.5 text-base font-semibold text-mercury-ui-brand-accessible-over-primary hover:bg-mercury-ui-brand-light transition-colors"
            >
              <span>{config.header.orderCtaLabel}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
