"use client";

import { useCallback, useEffect, useState } from "react";
import { STORE_RUNTIME_KEYS, TEMPLATE_CONFIG } from "@/config/site.config";
import { useOptionalSite } from "@/components/providers/SiteProvider";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { DEFAULT_MENU_CONFIG } from "@/data/menu-catalog";
import { formatPkr, getStoreDateParts } from "@/lib/format";
import type {
  CartItem,
  CartState,
  DayHours,
  DayOfWeek,
  FulfillmentType,
  LocationConfig,
  LocationSlug,
  LoyaltyAccount,
  MenuConfig,
  MenuItem,
  ModifierGroup,
  SelectedModifier,
  SiteConfig,
} from "@/types/site";

export { formatPkr, getStoreDateParts };

/* ============================================================
   Formatting & Menu Item Helpers
   ============================================================ */

export function getItemName(item: MenuItem, location: LocationSlug): string {
  return item.nameByLocation?.[location] ?? item.name;
}

export function getItemPricePkr(item: MenuItem, location: LocationSlug): number {
  return (
    item.pricePkrByLocation?.[location] ??
    item.pricePkrByLocation?.[TEMPLATE_CONFIG.regional.defaultLocationSlug] ??
    0
  );
}

export function hasItemModifiers(item: MenuItem): boolean {
  return Boolean(item.hasVariablePrice || (item.modifiers && item.modifiers.length > 0));
}

export function formatMenuPrice(item: MenuItem, location: LocationSlug): string {
  const amountPkr = getItemPricePkr(item, location);
  return `${formatPkr(amountPkr)}${hasItemModifiers(item) ? "+" : ""}`;
}

export function isItemAvailable(item: MenuItem, location: LocationSlug): boolean {
  return item.availableByLocation?.[location] !== false;
}

/* ============================================================
   Modifier Calculation & Validation Helpers
   ============================================================ */

export function calculateModifiersPkr(modifiers: SelectedModifier[]): number {
  return modifiers.reduce((sum, mod) => {
    const nested = mod.nestedSelections
      ? calculateModifiersPkr(mod.nestedSelections)
      : 0;
    return sum + mod.priceDeltaPkr + nested;
  }, 0);
}

export function flattenModifierLabels(modifiers: SelectedModifier[]): string[] {
  const lines: string[] = [];
  for (const mod of modifiers) {
    const priceSuffix =
      mod.priceDeltaPkr > 0 ? ` (+${formatPkr(mod.priceDeltaPkr)})` : "";
    if (mod.nestedSelections && mod.nestedSelections.length > 0) {
      const nestedText = mod.nestedSelections
        .map((n) => {
          const nPrice =
            n.priceDeltaPkr > 0 ? ` +${formatPkr(n.priceDeltaPkr)}` : "";
          return `${n.optionName}${nPrice}`;
        })
        .join(", ");
      lines.push(`${mod.groupName}: ${mod.optionName} (${nestedText})${priceSuffix}`);
    } else {
      lines.push(`${mod.groupName}: ${mod.optionName}${priceSuffix}`);
    }
  }
  return lines;
}

export function isModifierGroupSatisfied(
  group: ModifierGroup,
  selectedForGroup: SelectedModifier[]
): boolean {
  const minReq = group.required ? Math.max(1, group.minSelect || 1) : group.minSelect || 0;
  if (selectedForGroup.length < minReq) {
    return false;
  }
  for (const sel of selectedForGroup) {
    const opt = group.options.find((o) => o.id === sel.optionId);
    if (opt?.childGroups && opt.childGroups.length > 0) {
      for (const childGroup of opt.childGroups) {
        const childSelected = (sel.nestedSelections ?? []).filter(
          (n) => n.groupId === childGroup.id
        );
        if (!isModifierGroupSatisfied(childGroup, childSelected)) {
          return false;
        }
      }
    }
  }
  return true;
}

/* ============================================================
   Location Hours & Time Slot Helpers
   ============================================================ */

const DAYS_ORDER: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const SHORT_DAY: Record<DayOfWeek, string> = {
  Sunday: "Sun",
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
};

export function parseTimeToMinutes(timeStr?: string): number | null {
  if (!timeStr) return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hours = Number.parseInt(match[1], 10);
  const mins = Number.parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, "0")} ${period}`;
}

export interface LocationOpenStatus {
  isOpen: boolean;
  badgeText: string;
  shortStatus: string;
  todayHours: DayHours | undefined;
}

export function normalizeCloseMinutes(openMins: number, closeMins: number): number {
  return closeMins <= openMins ? closeMins + 1440 : closeMins;
}

export function getLocationStatus(
  location: LocationConfig,
  fulfillment: FulfillmentType,
  referenceDate: Date = new Date()
): LocationOpenStatus {
  const schedule = location.hours[fulfillment] ?? location.hours.store;
  const now = getStoreDateParts(referenceDate);
  const todayHours = schedule.find((d) => d.day === now.dayName);

  // Check if yesterday's overnight shift (e.g. 12:30 PM - 12:30 AM) is still open after midnight
  const prevDayName = DAYS_ORDER[(now.dayIndex + 6) % 7];
  const prevDayHours = schedule.find((d) => d.day === prevDayName);
  if (prevDayHours && !prevDayHours.closed) {
    const prevOpen = parseTimeToMinutes(prevDayHours.openTime);
    const prevClose = parseTimeToMinutes(prevDayHours.closeTime);
    if (
      prevOpen !== null &&
      prevClose !== null &&
      prevClose <= prevOpen &&
      now.minutesSinceMidnight < prevClose
    ) {
      return {
        isOpen: true,
        shortStatus: "Open",
        badgeText: `Open · Closes ${prevDayHours.closeTime}`,
        todayHours,
      };
    }
  }

  if (todayHours && !todayHours.closed) {
    const openMins = parseTimeToMinutes(todayHours.openTime);
    const closeMins = parseTimeToMinutes(todayHours.closeTime);
    if (openMins !== null && closeMins !== null) {
      const effectiveClose = normalizeCloseMinutes(openMins, closeMins);
      if (now.minutesSinceMidnight >= openMins && now.minutesSinceMidnight < effectiveClose) {
        return {
          isOpen: true,
          shortStatus: "Open",
          badgeText: `Open · Closes ${todayHours.closeTime}`,
          todayHours,
        };
      }
      if (now.minutesSinceMidnight < openMins) {
        return {
          isOpen: false,
          shortStatus: "Closed",
          badgeText: `Closed · Opens today ${todayHours.openTime}`,
          todayHours,
        };
      }
    }
  }

  // Find next open day
  for (let offset = 1; offset <= 7; offset++) {
    const nextIdx = (now.dayIndex + offset) % 7;
    const nextDayName = DAYS_ORDER[nextIdx];
    const nextDay = schedule.find((d) => d.day === nextDayName);
    if (nextDay && !nextDay.closed && nextDay.openTime) {
      const dayLabel = offset === 1 ? "tomorrow" : SHORT_DAY[nextDayName];
      return {
        isOpen: false,
        shortStatus: "Closed",
        badgeText: `Closed · Opens ${dayLabel} ${nextDay.openTime}`,
        todayHours,
      };
    }
  }

  return {
    isOpen: false,
    shortStatus: "Closed",
    badgeText: "Closed",
    todayHours,
  };
}

export interface ScheduleSlot {
  value: string;
  label: string;
  isAsap?: boolean;
}

export interface ScheduleDay {
  dateKey: string;
  dayName: DayOfWeek;
  shortDay: string;
  title: string;
  dateLabel: string;
  closed: boolean;
  displayText: string;
  slots: ScheduleSlot[];
}

export function generateScheduleDays(
  location: LocationConfig,
  fulfillment: FulfillmentType,
  referenceDate: Date = new Date()
): ScheduleDay[] {
  const schedule = location.hours[fulfillment] ?? location.hours.store;
  const now = getStoreDateParts(referenceDate);
  const baseDate = referenceDate;
  const days: ScheduleDay[] = [];

  for (let offset = 0; offset < 7; offset++) {
    const targetDate = new Date(baseDate.getTime() + offset * 86_400_000);
    const parts = getStoreDateParts(targetDate);
    const dayHours = schedule.find((d) => d.day === parts.dayName);

    const monthShort = new Intl.DateTimeFormat("en-US", {
      timeZone: TEMPLATE_CONFIG.regional.timeZone,
      month: "short",
    }).format(targetDate);

    const title =
      offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : SHORT_DAY[parts.dayName];
    const dateLabel = `${monthShort} ${parts.dayOfMonth}`;

    const slots: ScheduleSlot[] = [];

    if (dayHours && !dayHours.closed) {
      const openMins = parseTimeToMinutes(dayHours.openTime);
      const closeMins = parseTimeToMinutes(dayHours.closeTime);

      if (openMins !== null && closeMins !== null) {
        const effectiveClose = normalizeCloseMinutes(openMins, closeMins);
        let startMins = openMins + 15;

        if (offset === 0) {
          const prevDayName = DAYS_ORDER[(now.dayIndex + 6) % 7];
          const prevDayHours = schedule.find((d) => d.day === prevDayName);
          const prevOpen = prevDayHours && !prevDayHours.closed
            ? parseTimeToMinutes(prevDayHours.openTime)
            : null;
          const prevClose = prevDayHours && !prevDayHours.closed
            ? parseTimeToMinutes(prevDayHours.closeTime)
            : null;
          const openFromOvernight =
            prevOpen !== null &&
            prevClose !== null &&
            prevClose <= prevOpen &&
            now.minutesSinceMidnight < prevClose - 15;

          const isCurrentlyOpen =
            openFromOvernight ||
            (now.minutesSinceMidnight >= openMins &&
              now.minutesSinceMidnight < effectiveClose - 15);
          if (isCurrentlyOpen) {
            slots.push({
              value: "ASAP",
              label: `ASAP (~${location.estimatedPrepMinutes}–${location.estimatedPrepMinutes + 10} min)`,
              isAsap: true,
            });
          }
          const minScheduled = now.minutesSinceMidnight + 30;
          const rounded = Math.ceil(minScheduled / 15) * 15;
          startMins = Math.max(startMins, rounded);
        }

        for (let m = startMins; m <= effectiveClose; m += 15) {
          const timeStr = formatMinutesToTime(m);
          const dayPrefix = offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : `${SHORT_DAY[parts.dayName]}, ${dateLabel}`;
          slots.push({
            value: `${dayPrefix}, ${timeStr}`,
            label: timeStr,
          });
        }
      }
    }

    days.push({
      dateKey: parts.dateKey,
      dayName: parts.dayName,
      shortDay: SHORT_DAY[parts.dayName],
      title,
      dateLabel,
      closed: Boolean(dayHours?.closed) || slots.length === 0,
      displayText: dayHours?.displayText ?? "Closed",
      slots,
    });
  }

  return days;
}

/* ============================================================
   SiteProvider Safe Adapter Hook
   ============================================================ */

export interface OrderingToast {
  id: string;
  message: string;
  actionLabel?: string;
}

interface RawSiteContext {
  config?: SiteConfig;
  siteConfig?: SiteConfig;
  menu?: MenuConfig;
  menuConfig?: MenuConfig;
  cart?: CartState;
  setCart?: (updater: CartState | ((prev: CartState) => CartState)) => void;
  cartId?: string;
  isCartOpen?: boolean;
  cartOpen?: boolean;
  setIsCartOpen?: (open: boolean) => void;
  setCartOpen?: (open: boolean) => void;
  openCart?: () => void;
  closeCart?: () => void;
  addToCart?: (item: CartItem) => void;
  addItem?: (item: CartItem) => void;
  updateItemQuantity?: (itemId: string, quantity: number) => void;
  updateQuantity?: (itemId: string, quantity: number) => void;
  removeItem?: (itemId: string) => void;
  removeFromCart?: (itemId: string) => void;
  clearCart?: () => void;
  setLocationSlug?: (slug: LocationSlug) => void;
  setLocation?: (slug: LocationSlug) => void;
  setFulfillment?: (fulfillment: FulfillmentType) => void;
  setScheduledFor?: (scheduledFor: string | null) => void;
  setDeliveryAddress?: (address: string) => void;
  loyaltyAccount?: LoyaltyAccount | null;
}

const DEFAULT_CART_STATE: CartState = {
  locationSlug: TEMPLATE_CONFIG.regional.defaultLocationSlug,
  fulfillment: "pickup",
  scheduledFor: null,
  deliveryAddress: "",
  items: [],
  tipPercent: 10,
};

function getStableFallbackCartId(): string {
  if (typeof window === "undefined") return "cart-local";
  const key = STORE_RUNTIME_KEYS.cartIdLocalStorageKey;
  let existing = window.localStorage.getItem(key);
  if (!existing) {
    existing = `cart-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(key, existing);
  }
  return existing;
}

export function useOrderingSite(
  initialLocation: LocationSlug = TEMPLATE_CONFIG.regional.defaultLocationSlug,
  initialConfig?: SiteConfig,
  initialMenu?: MenuConfig
) {
  const raw = useOptionalSite() as unknown as RawSiteContext | null;

  const [fallbackCart, setFallbackCart] = useState<CartState>(() => ({
    ...DEFAULT_CART_STATE,
    locationSlug: initialLocation,
  }));
  const [fallbackCartOpen, setFallbackCartOpen] = useState(false);
  const [fallbackCartId, setFallbackCartId] = useState("cart-local");

  useEffect(() => {
    setFallbackCartId(getStableFallbackCartId());
  }, []);

  const config: SiteConfig =
    raw?.config ?? raw?.siteConfig ?? initialConfig ?? DEFAULT_SITE_CONFIG;
  const menu: MenuConfig =
    raw?.menu ?? raw?.menuConfig ?? initialMenu ?? DEFAULT_MENU_CONFIG;

  const cart: CartState = raw?.cart ?? fallbackCart;
  const cartId: string = raw?.cartId ?? fallbackCartId;

  const isCartOpen: boolean =
    raw?.isCartOpen ?? raw?.cartOpen ?? fallbackCartOpen;

  const setCartOpen = useCallback(
    (open: boolean) => {
      if (raw?.setIsCartOpen) {
        raw.setIsCartOpen(open);
      } else if (raw?.setCartOpen) {
        raw.setCartOpen(open);
      } else if (open && raw?.openCart) {
        raw.openCart();
      } else if (!open && raw?.closeCart) {
        raw.closeCart();
      } else {
        setFallbackCartOpen(open);
      }
    },
    [raw]
  );

  const mutateCart = useCallback(
    (updater: (prev: CartState) => CartState) => {
      if (raw?.setCart) {
        raw.setCart(updater);
      } else {
        setFallbackCart(updater);
      }
    },
    [raw]
  );

  const addItemToCart = useCallback(
    (newItem: CartItem) => {
      if (raw?.addToCart) {
        raw.addToCart(newItem);
        return;
      }
      if (raw?.addItem) {
        raw.addItem(newItem);
        return;
      }
      mutateCart((prev) => {
        const modSig = JSON.stringify(newItem.selectedModifiers);
        const existingIdx = prev.items.findIndex(
          (i) =>
            i.menuItemId === newItem.menuItemId &&
            JSON.stringify(i.selectedModifiers) === modSig &&
            (i.specialInstructions ?? "") === (newItem.specialInstructions ?? "")
        );
        if (existingIdx >= 0) {
          const nextItems = [...prev.items];
          nextItems[existingIdx] = {
            ...nextItems[existingIdx],
            quantity: nextItems[existingIdx].quantity + newItem.quantity,
          };
          return { ...prev, items: nextItems };
        }
        return { ...prev, items: [...prev.items, newItem] };
      });
    },
    [raw, mutateCart]
  );

  const updateItemQuantity = useCallback(
    (itemId: string, quantity: number) => {
      if (raw?.updateItemQuantity) {
        raw.updateItemQuantity(itemId, quantity);
        return;
      }
      if (raw?.updateQuantity) {
        raw.updateQuantity(itemId, quantity);
        return;
      }
      mutateCart((prev) => {
        if (quantity <= 0) {
          const nextItems = prev.items.filter((i) => i.id !== itemId);
          return {
            ...prev,
            items: nextItems,
            ...(nextItems.length === 0
              ? { tipPercent: 10, customTipPkr: undefined }
              : {}),
          };
        }
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.id === itemId ? { ...i, quantity } : i
          ),
        };
      });
    },
    [raw, mutateCart]
  );

  const removeItem = useCallback(
    (itemId: string) => {
      if (raw?.removeItem) {
        raw.removeItem(itemId);
        return;
      }
      if (raw?.removeFromCart) {
        raw.removeFromCart(itemId);
        return;
      }
      mutateCart((prev) => {
        const nextItems = prev.items.filter((i) => i.id !== itemId);
        return {
          ...prev,
          items: nextItems,
          ...(nextItems.length === 0
            ? { tipPercent: 10, customTipPkr: undefined }
            : {}),
        };
      });
    },
    [raw, mutateCart]
  );

  const clearCart = useCallback(() => {
    if (raw?.clearCart) {
      raw.clearCart();
      return;
    }
    mutateCart((prev) => ({
      ...prev,
      items: [],
      tipPercent: 10,
      customTipPkr: undefined,
      promoCode: undefined,
      redeemPoints: undefined,
    }));
  }, [raw, mutateCart]);

  const setLocationSlug = useCallback(
    (slug: LocationSlug, clearItems = false) => {
      if (!clearItems && raw?.setLocationSlug) {
        raw.setLocationSlug(slug);
        return;
      }
      if (!clearItems && raw?.setLocation) {
        raw.setLocation(slug);
        return;
      }
      mutateCart((prev) => ({
        ...prev,
        locationSlug: slug,
        items: clearItems ? [] : prev.items,
      }));
    },
    [raw, mutateCart]
  );

  const setFulfillment = useCallback(
    (fulfillment: FulfillmentType) => {
      if (raw?.setFulfillment) {
        raw.setFulfillment(fulfillment);
        return;
      }
      mutateCart((prev) => ({ ...prev, fulfillment }));
    },
    [raw, mutateCart]
  );

  const setScheduledFor = useCallback(
    (scheduledFor: string | null) => {
      if (raw?.setScheduledFor) {
        raw.setScheduledFor(scheduledFor);
        return;
      }
      mutateCart((prev) => ({ ...prev, scheduledFor }));
    },
    [raw, mutateCart]
  );

  const setDeliveryAddress = useCallback(
    (deliveryAddress: string) => {
      if (raw?.setDeliveryAddress) {
        raw.setDeliveryAddress(deliveryAddress);
        return;
      }
      mutateCart((prev) => ({ ...prev, deliveryAddress }));
    },
    [raw, mutateCart]
  );

  const setTip = useCallback(
    (tipPercent: number, customTipPkr?: number) => {
      mutateCart((prev) => ({ ...prev, tipPercent, customTipPkr }));
    },
    [mutateCart]
  );

  return {
    config,
    menu,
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
    loyaltyAccount: raw?.loyaltyAccount ?? null,
  };
}
