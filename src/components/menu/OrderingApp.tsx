"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import {
  LOCATION_SLUGS,
  STORE_RUNTIME_KEYS,
  TEMPLATE_CONFIG,
} from "@/config/site.config";
import type {
  CartItem,
  FulfillmentType,
  GroupOrderRecord,
  LocationSlug,
  MenuConfig,
  MenuItem,
  SiteConfig,
} from "@/types/site";
import {
  formatPkr,
  getItemName,
  getLocationStatus,
  useOrderingSite,
} from "@/components/menu/menu-utils";
import { MostOrderedRail } from "@/components/menu/MostOrderedRail";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { ItemDetailsModal } from "@/components/menu/ItemDetailsModal";
import { OrderDetailsModal } from "@/components/menu/OrderDetailsModal";
import { OrderTimeModal } from "@/components/menu/OrderTimeModal";
import { GroupOrderModal } from "@/components/menu/GroupOrderModal";
import { StoreHoursModal } from "@/components/menu/StoreHoursModal";
import { CartDrawer } from "@/components/menu/CartDrawer";

interface OrderingAppProps {
  initialLocation: LocationSlug;
  isUnfilteredLanding?: boolean;
  initialConfig?: SiteConfig;
  initialMenu?: MenuConfig;
}

function slugifyCategory(name: string): string {
  return `category-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}`;
}

export function OrderingApp({
  initialLocation,
  isUnfilteredLanding = false,
  initialConfig,
  initialMenu,
}: OrderingAppProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    config,
    menu: baseMenu,
    cart,
    cartId,
    isCartOpen,
    setCartOpen,
    addItemToCart,
    updateItemQuantity,
    removeItem,
    clearCart,
    setLocationSlug,
    setFulfillment,
    setScheduledFor,
    setDeliveryAddress,
    setTip,
  } = useOrderingSite(initialLocation, initialConfig, initialMenu);

  const [menu, setMenu] = useState<MenuConfig>(baseMenu);

  useEffect(() => {
    setMenu(baseMenu);
  }, [baseMenu]);

  useEffect(() => {
    const refreshLiveMenu = async () => {
      try {
        const res = await fetch(
          `/api/menu/${encodeURIComponent(initialLocation)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          categories?: string[];
          categorySubtitles?: Record<string, string>;
          items?: MenuItem[];
        };
        if (Array.isArray(data.items) && Array.isArray(data.categories)) {
          setMenu((prev) => ({
            categoriesByLocation: {
              ...prev.categoriesByLocation,
              [initialLocation]: data.categories!,
            },
            categorySubtitles:
              data.categorySubtitles ?? prev.categorySubtitles,
            items: data.items!,
          }));
        }
      } catch {
        // Keep current menu when offline
      }
    };

    const onUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ menuConfig?: MenuConfig }>).detail;
      if (detail?.menuConfig) {
        setMenu(detail.menuConfig);
      } else {
        void refreshLiveMenu();
      }
    };

    window.addEventListener(STORE_RUNTIME_KEYS.configUpdatedEvent, onUpdate);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(STORE_RUNTIME_KEYS.configBroadcastChannel);
      channel.onmessage = (msg) => {
        const payload = msg.data as { menuConfig?: MenuConfig } | null;
        if (payload?.menuConfig) {
          setMenu(payload.menuConfig);
        } else {
          void refreshLiveMenu();
        }
      };
    } catch {
      // BroadcastChannel unsupported
    }

    return () => {
      window.removeEventListener(STORE_RUNTIME_KEYS.configUpdatedEvent, onUpdate);
      channel?.close();
    };
  }, [initialLocation]);

  const [activeLocation, setActiveLocation] = useState<LocationSlug>(initialLocation);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Most ordered");

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [orderDetailsOpen, setOrderDetailsOpen] = useState(false);
  const [orderTimeOpen, setOrderTimeOpen] = useState(false);
  const [groupOrderOpen, setGroupOrderOpen] = useState(false);
  const [storeHoursOpen, setStoreHoursOpen] = useState(false);
  const [activeGroupOrder, setActiveGroupOrder] = useState<GroupOrderRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const mobileCategoryStripRef = useRef<HTMLDivElement>(null);
  const handledQueryRef = useRef<string>("");
  const syncedRouteLocationRef = useRef<LocationSlug | null>(null);

  // Sync active location once per route change when cart is empty
  useEffect(() => {
    if (syncedRouteLocationRef.current === initialLocation) return;
    syncedRouteLocationRef.current = initialLocation;
    setActiveLocation(initialLocation);
    if (cart.items.length === 0 && cart.locationSlug !== initialLocation) {
      setLocationSlug(initialLocation, false);
    }
  }, [initialLocation, cart.items.length, cart.locationSlug, setLocationSlug]);

  // Handle URL query params: ?item=<slug> and ?dialogState=orderDetails
  useEffect(() => {
    const itemParam = searchParams.get("item");
    const dialogStateParam = searchParams.get("dialogState");
    const sig = `${itemParam ?? ""}|${dialogStateParam ?? ""}`;
    if (!sig || sig === "|" || handledQueryRef.current === sig) return;
    handledQueryRef.current = sig;

    if (itemParam) {
      const found = menu.items.find(
        (m) => m.slug === itemParam || m.id === itemParam
      );
      if (found) {
        setSelectedItem(found);
      }
    }
    if (dialogStateParam === "orderDetails") {
      setOrderDetailsOpen(true);
    }
  }, [searchParams, menu.items]);

  const clearUrlQueryParam = useCallback(
    (key: "item" | "dialogState") => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(searchParams.toString());
      if (!params.has(key)) return;
      params.delete(key);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const defaultLocationSlug = TEMPLATE_CONFIG.regional.defaultLocationSlug;
  const locationConfig =
    config.locations[activeLocation] ?? config.locations[defaultLocationSlug];
  const locationStatus = useMemo(
    () => getLocationStatus(locationConfig, cart.fulfillment),
    [locationConfig, cart.fulfillment]
  );

  const categories = useMemo(
    () =>
      menu.categoriesByLocation[activeLocation] ??
      menu.categoriesByLocation[defaultLocationSlug] ??
      [],
    [menu.categoriesByLocation, activeLocation, defaultLocationSlug]
  );

  const mostOrderedItems = useMemo(
    () =>
      menu.items
        .filter((item) => item.mostOrderedByLocation?.[activeLocation])
        .slice(0, 8),
    [menu.items, activeLocation]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const categorizedSections = useMemo(() => {
    return categories
      .filter((cat) => cat !== "Most ordered")
      .map((cat) => {
        const items = menu.items.filter((item) => {
          if (item.category !== cat) return false;
          if (!normalizedQuery) return true;
          const localizedName = getItemName(item, activeLocation).toLowerCase();
          return (
            localizedName.includes(normalizedQuery) ||
            item.description.toLowerCase().includes(normalizedQuery) ||
            item.category.toLowerCase().includes(normalizedQuery)
          );
        });
        return {
          name: cat,
          subtitle: menu.categorySubtitles?.[cat],
          id: slugifyCategory(cat),
          items,
        };
      })
      .filter((sec) => sec.items.length > 0);
  }, [categories, menu.items, menu.categorySubtitles, normalizedQuery, activeLocation]);

  // IntersectionObserver for active-scroll-highlighted category list
  useEffect(() => {
    if (normalizedQuery) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const catName = visible[0].target.getAttribute("data-category-name");
          if (catName) setActiveCategory(catName);
        }
      },
      {
        rootMargin: "-120px 0px -65% 0px",
        threshold: 0.05,
      }
    );

    const mostEl = document.getElementById("category-most-ordered");
    if (mostEl) observer.observe(mostEl);

    for (const sec of categorizedSections) {
      const el = sectionRefs.current[sec.name];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [categorizedSections, normalizedQuery]);

  const scrollToCategory = (categoryName: string) => {
    setActiveCategory(categoryName);
    if (categoryName === "Most ordered") {
      const el = document.getElementById("category-most-ordered");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const el = sectionRefs.current[categoryName];
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSwitchLocation = (
    nextLoc: LocationSlug,
    shouldClearCart = false,
    nextFulfillment?: FulfillmentType,
    nextAddress?: string
  ) => {
    setActiveLocation(nextLoc);
    setLocationSlug(nextLoc, shouldClearCart);
    if (nextFulfillment) setFulfillment(nextFulfillment);
    if (nextAddress !== undefined) setDeliveryAddress(nextAddress);

    if (!isUnfilteredLanding && nextLoc !== initialLocation) {
      router.push(`/menu/${nextLoc}`);
    }
  };

  const handleAddedToCart = (cartItem: CartItem) => {
    addItemToCart(cartItem);
    setToastMessage(`Added ${cartItem.quantity}x ${cartItem.name} to cart`);
    setTimeout(() => {
      setToastMessage((prev) =>
        prev === `Added ${cartItem.quantity}x ${cartItem.name} to cart` ? null : prev
      );
    }, 4000);
  };

  const handleAddRecommendation = (rec: MenuItem) => {
    const hasRequired = (rec.modifiers ?? []).some((m) => m.required);
    if (hasRequired) {
      setCartOpen(false);
      setSelectedItem(rec);
      return;
    }
    const basePrice =
      rec.pricePkrByLocation[activeLocation] ??
      rec.pricePkrByLocation[defaultLocationSlug] ??
      0;
    const itemName = getItemName(rec, activeLocation);
    addItemToCart({
      id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      menuItemId: rec.id,
      name: itemName,
      imageUrl: rec.imageUrl,
      basePricePkr: basePrice,
      unitPricePkr: basePrice,
      quantity: 1,
      selectedModifiers: [],
      notEligibleForPoints: rec.notEligibleForPoints,
    });
  };

  const cartItemCount = useMemo(
    () => cart.items.reduce((sum, i) => sum + i.quantity, 0),
    [cart.items]
  );

  const cartSubtotalPkr = useMemo(
    () =>
      cart.items.reduce(
        (sum, i) => sum + i.unitPricePkr * i.quantity,
        0
      ),
    [cart.items]
  );

  const orderingPaused =
    Boolean(config.settings.onlineOrderingPaused) || !locationConfig.orderingEnabled;

  const scheduleButtonLabel = cart.scheduledFor
    ? cart.scheduledFor
    : `Today, ASAP (~${locationConfig.estimatedPrepMinutes} min)`;

  const addressButtonLabel =
    cart.fulfillment === "delivery" && cart.deliveryAddress
      ? cart.deliveryAddress
      : locationConfig.street;

  return (
    <main className="min-h-screen bg-white text-[#0D0D0D]">
      {/* Online Ordering Paused Banner */}
      {orderingPaused && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-amber-950">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 text-center text-xs font-medium sm:text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              {config.settings.pausedMessage ||
                `Online ordering for ${config.brand.name} - ${locationConfig.shortName} is temporarily paused.`}
            </span>
          </div>
        </div>
      )}

      {/* Unfiltered /menu Landing Location Selector Strip */}
      {isUnfilteredLanding && (
        <div className="border-b border-gray-200 bg-[#F3F4F6] px-4 py-2.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-medium text-gray-700">
              Choose a {TEMPLATE_CONFIG.regional.cityRegionLabel} branch to
              customize pricing &amp; menu order:
            </span>
            <div className="inline-flex rounded-full bg-white p-1 shadow-xs">
              {LOCATION_SLUGS.map((slug) => {
                const isCurr = activeLocation === slug;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => {
                      if (slug === activeLocation) return;
                      if (cart.items.length > 0) {
                        setOrderDetailsOpen(true);
                      } else {
                        handleSwitchLocation(slug, false);
                      }
                    }}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition ${
                      isCurr
                        ? "bg-[#0D0D0D] text-white"
                        : "text-gray-700 hover:text-[#0D0D0D]"
                    }`}
                  >
                    {config.locations[slug].shortName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Group Order Banner */}
      {activeGroupOrder && (
        <div className="border-b border-mercury-ui-brand-primary/30 bg-mercury-ui-brand-primary/10 px-4 py-2.5">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 font-medium text-[#0D0D0D]">
              <Users className="h-4 w-4 text-mercury-ui-brand-dark" />
              <span>
                Group order active · Host: <strong>{activeGroupOrder.hostName}</strong>{" "}
                (<span className="font-mono">{activeGroupOrder.shareCode}</span>)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setGroupOrderOpen(true)}
              className="font-semibold text-mercury-ui-brand-dark hover:underline"
            >
              Share link
            </button>
          </div>
        </div>
      )}

      {/* TOP BAR / LOCATION HEADER */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          {/* Desktop Top Bar */}
          <div className="hidden lg:flex lg:items-center lg:justify-between lg:gap-4">
            {/* Left: Title + Status Pill */}
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-[#0D0D0D]">
                {config.brand.name} - {locationConfig.shortName}
              </h1>

              <button
                type="button"
                onClick={() => setStoreHoursOpen(true)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition hover:opacity-90 ${
                  locationStatus.isOpen
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-900"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    locationStatus.isOpen ? "bg-mercury-ui-success" : "bg-amber-500"
                  }`}
                />
                <span>{locationStatus.badgeText}</span>
              </button>
            </div>

            {/* Right: Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Pickup | Delivery Segmented Toggle */}
              <div className="inline-flex rounded-full bg-[#F3F4F6] p-1">
                {(["pickup", "delivery"] as const).map((mode) => {
                  const active = cart.fulfillment === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setFulfillment(mode);
                        if (mode === "delivery" && !cart.deliveryAddress) {
                          setOrderDetailsOpen(true);
                        }
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                        active
                          ? "bg-[#0D0D0D] text-white shadow-xs"
                          : "text-gray-700 hover:text-[#0D0D0D]"
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>

              {/* Group Button */}
              <button
                type="button"
                onClick={() => setGroupOrderOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-[#F3F4F6] px-3.5 py-2 text-xs font-semibold text-[#0D0D0D] transition hover:bg-gray-200"
              >
                <Users className="h-3.5 w-3.5" />
                Group
              </button>

              {/* Address / Location Selector Button */}
              <button
                type="button"
                onClick={() => setOrderDetailsOpen(true)}
                className="inline-flex max-w-[220px] items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0D0D0D] transition hover:bg-[#F3F4F6]"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-mercury-ui-brand-primary" />
                <span className="truncate">{addressButtonLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              </button>

              {/* Scheduled Time Selector */}
              <button
                type="button"
                onClick={() => setOrderTimeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0D0D0D] transition hover:bg-[#F3F4F6]"
              >
                <Clock className="h-3.5 w-3.5 shrink-0 text-mercury-ui-brand-primary" />
                <span>{scheduleButtonLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              </button>

              {/* Desktop Cart Button */}
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-4 py-2 text-xs font-bold text-mercury-ui-brand-accessible-over-primary shadow-xs transition hover:bg-mercury-ui-brand-dark"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>
                  Cart
                  {cartItemCount > 0
                    ? ` · ${cartItemCount} · ${formatPkr(cartSubtotalPkr)}`
                    : ""}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Compact Header (< lg) */}
          <div className="space-y-3 lg:hidden">
            {/* Centered Title + Status Pill */}
            <div className="flex flex-col items-center text-center">
              <h1 className="text-xl font-bold tracking-tight text-[#0D0D0D]">
                {config.brand.name} - {locationConfig.shortName}
              </h1>
              <button
                type="button"
                onClick={() => setStoreHoursOpen(true)}
                className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  locationStatus.isOpen
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-900"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    locationStatus.isOpen ? "bg-mercury-ui-success" : "bg-amber-500"
                  }`}
                />
                <span>{locationStatus.badgeText}</span>
              </button>
            </div>

            {/* Row 1: Pickup | Delivery + Group */}
            <div className="flex items-center justify-center gap-2">
              <div className="inline-flex flex-1 max-w-[230px] rounded-full bg-[#F3F4F6] p-1">
                {(["pickup", "delivery"] as const).map((mode) => {
                  const active = cart.fulfillment === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setFulfillment(mode);
                        if (mode === "delivery" && !cart.deliveryAddress) {
                          setOrderDetailsOpen(true);
                        }
                      }}
                      className={`flex-1 rounded-full py-1.5 text-xs font-semibold capitalize transition ${
                        active
                          ? "bg-[#0D0D0D] text-white shadow-xs"
                          : "text-gray-700"
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setGroupOrderOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-[#F3F4F6] px-3.5 py-2 text-xs font-semibold text-[#0D0D0D]"
              >
                <Users className="h-3.5 w-3.5" />
                Group
              </button>
            </div>

            {/* Row 2: Location/Address + Scheduled Time */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOrderDetailsOpen(true)}
                className="flex items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-left text-xs font-medium text-[#0D0D0D]"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-mercury-ui-brand-primary" />
                  <span className="truncate">{addressButtonLabel}</span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              </button>

              <button
                type="button"
                onClick={() => setOrderTimeOpen(true)}
                className="flex items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-left text-xs font-medium text-[#0D0D0D]"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-mercury-ui-brand-primary" />
                  <span className="truncate">{scheduleButtonLabel}</span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              </button>
            </div>

            {/* Mobile Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3.5 h-4 w-4 text-gray-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search menu..."
                aria-label="Search menu"
                className="w-full rounded-full border border-gray-200 bg-[#F3F4F6] py-2 pr-9 pl-10 text-sm text-[#0D0D0D] placeholder:text-gray-500 focus:border-[#0D0D0D] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-2 right-3 rounded-full p-0.5 text-gray-500 hover:bg-gray-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sticky Horizontal Category Pill Bar (< lg) */}
      <div className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur lg:hidden">
        <div
          ref={mobileCategoryStripRef}
          className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2.5"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => scrollToCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#0D0D0D] text-white"
                    : "bg-[#F3F4F6] text-[#0D0D0D] hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN CONTENT BODY */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[260px_1fr] lg:gap-10 lg:px-8 lg:py-8">
        {/* Desktop Sticky Left Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-6">
            {/* Search Menu Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3.5 h-4 w-4 text-gray-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search menu"
                aria-label="Search menu"
                className="w-full rounded-xl border border-gray-200 bg-[#F3F4F6] py-2 pr-9 pl-10 text-sm text-[#0D0D0D] placeholder:text-gray-500 focus:border-[#0D0D0D] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-2 right-2.5 rounded-full p-0.5 text-gray-500 hover:bg-gray-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Active-Scroll-Highlighted Category List */}
            <nav aria-label="Menu categories">
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Categories
              </p>
              <ul className="space-y-1">
                {categories.map((cat) => {
                  const active = activeCategory === cat && !normalizedQuery;
                  return (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => {
                          if (normalizedQuery) setSearchQuery("");
                          scrollToCategory(cat);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm font-medium transition ${
                          active
                            ? "bg-[#0D0D0D] text-white shadow-xs"
                            : "text-gray-700 hover:bg-[#F3F4F6] hover:text-[#0D0D0D]"
                        }`}
                      >
                        <span>{cat}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Quick Location Switch */}
            <div className="rounded-2xl border border-gray-200 bg-[#F3F4F6] p-3.5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Switch Location
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {LOCATION_SLUGS.map((slug) => {
                  const isCurr = activeLocation === slug;
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => {
                        if (slug === activeLocation) return;
                        if (cart.items.length > 0) {
                          setOrderDetailsOpen(true);
                        } else {
                          handleSwitchLocation(slug, false);
                        }
                      }}
                      className={`rounded-xl py-2 text-xs font-semibold transition ${
                        isCurr
                          ? "bg-[#0D0D0D] text-white shadow-xs"
                          : "bg-white text-[#0D0D0D] hover:bg-gray-100"
                      }`}
                    >
                      {config.locations[slug].shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Menu Column */}
        <div className="min-w-0 pb-24 lg:pb-12">
          {/* Most Ordered Rail (hidden during search) */}
          {!normalizedQuery && (
            <MostOrderedRail
              items={mostOrderedItems}
              location={activeLocation}
              brandName={config.brand.name}
              locationShortName={locationConfig.shortName}
              onSelect={(item) => setSelectedItem(item)}
            />
          )}

          {/* Active Search Header */}
          {normalizedQuery && (
            <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-3">
              <p className="text-sm text-gray-600">
                Search results for{" "}
                <strong className="text-[#0D0D0D]">&ldquo;{searchQuery}&rdquo;</strong>
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs font-semibold text-mercury-ui-brand-dark hover:underline"
              >
                Clear search
              </button>
            </div>
          )}

          {/* Categorized Menu Sections */}
          {categorizedSections.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-[#F3F4F6] p-10 text-center">
              <Search className="mx-auto h-8 w-8 text-gray-400" />
              <h2 className="mt-3 text-lg font-bold text-[#0D0D0D]">
                No dishes matched &ldquo;{searchQuery}&rdquo;
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Try searching for Karahi, Malai Boti, Biryani, Roghani Naan, or
                Mango Lassi.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-5 rounded-full bg-[#0D0D0D] px-5 py-2 text-xs font-semibold text-white transition hover:bg-gray-800"
              >
                Reset search
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {categorizedSections.map((section) => (
                <section
                  key={section.name}
                  id={section.id}
                  data-category-name={section.name}
                  ref={(el) => {
                    sectionRefs.current[section.name] = el;
                  }}
                  aria-labelledby={`${section.id}-heading`}
                  className="scroll-mt-24 lg:scroll-mt-8"
                >
                  <div className="mb-4">
                    <h2
                      id={`${section.id}-heading`}
                      className="text-xl font-bold tracking-tight text-[#0D0D0D] sm:text-2xl"
                    >
                      {section.name}
                    </h2>
                    {section.subtitle && (
                      <p className="mt-1 text-sm text-gray-600">
                        {section.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {section.items.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        item={item}
                        location={activeLocation}
                        onSelect={(chosen) => setSelectedItem(chosen)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Full-Width Gold Bottom Cart Bar (< lg) */}
      {cartItemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 p-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary px-5 py-3.5 text-sm font-bold text-mercury-ui-brand-accessible-over-primary shadow-lg transition hover:bg-mercury-ui-brand-dark"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>
              View cart · {cartItemCount} {cartItemCount === 1 ? "Item" : "Items"} ·{" "}
              {formatPkr(cartSubtotalPkr)}
            </span>
          </button>
        </div>
      )}

      {/* Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed right-4 bottom-20 z-40 flex items-center gap-3 rounded-full bg-[#0D0D0D] px-4 py-2.5 text-xs font-medium text-white shadow-xl lg:bottom-6"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartOpen(true);
            }}
            className="rounded-full bg-mercury-ui-brand-primary px-3 py-1 text-xs font-bold text-mercury-ui-brand-accessible-over-primary"
          >
            View cart
          </button>
        </div>
      )}

      {/* MODALS & DRAWERS */}
      <ItemDetailsModal
        item={selectedItem}
        location={activeLocation}
        cartId={cartId}
        fulfillment={cart.fulfillment}
        orderingPaused={orderingPaused}
        onClose={() => {
          setSelectedItem(null);
          clearUrlQueryParam("item");
        }}
        onAddToCart={handleAddedToCart}
      />

      <OrderDetailsModal
        open={orderDetailsOpen}
        onClose={() => {
          setOrderDetailsOpen(false);
          clearUrlQueryParam("dialogState");
        }}
        locations={config.locations}
        brandName={config.brand.name}
        currentLocation={activeLocation}
        currentFulfillment={cart.fulfillment}
        currentDeliveryAddress={cart.deliveryAddress}
        cartItemCount={cartItemCount}
        onConfirm={({ locationSlug, fulfillment, deliveryAddress, clearCart: shouldClear }) => {
          handleSwitchLocation(
            locationSlug,
            Boolean(shouldClear),
            fulfillment,
            deliveryAddress
          );
        }}
      />

      <OrderTimeModal
        open={orderTimeOpen}
        onClose={() => setOrderTimeOpen(false)}
        location={locationConfig}
        brandName={config.brand.name}
        fulfillment={cart.fulfillment}
        currentScheduledFor={cart.scheduledFor}
        onConfirm={(scheduledFor) => setScheduledFor(scheduledFor)}
      />

      <GroupOrderModal
        open={groupOrderOpen}
        onClose={() => setGroupOrderOpen(false)}
        location={locationConfig}
        brandName={config.brand.name}
        fulfillment={cart.fulfillment}
        onGroupOrderCreated={(grp) => setActiveGroupOrder(grp)}
      />

      <StoreHoursModal
        open={storeHoursOpen}
        onClose={() => setStoreHoursOpen(false)}
        location={locationConfig}
        brandName={config.brand.name}
      />

      <CartDrawer
        open={isCartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        cartId={cartId}
        location={locationConfig}
        brandName={config.brand.name}
        menu={menu}
        settings={config.settings}
        groupOrderId={activeGroupOrder?.id}
        onUpdateQuantity={updateItemQuantity}
        onRemoveItem={removeItem}
        onAddRecommendation={handleAddRecommendation}
        onClearCart={clearCart}
        onSetTip={setTip}
        onSetDeliveryAddress={setDeliveryAddress}
        onOpenOrderDetails={() => {
          setCartOpen(false);
          setOrderDetailsOpen(true);
        }}
        onOpenOrderTime={() => {
          setCartOpen(false);
          setOrderTimeOpen(true);
        }}
      />
    </main>
  );
}
