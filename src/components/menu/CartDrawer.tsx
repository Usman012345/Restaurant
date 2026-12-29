"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import type {
  CartState,
  LocationConfig,
  LocationSlug,
  MenuConfig,
  MenuItem,
  OrderRecord,
  SettingsConfig,
} from "@/types/site";
import {
  flattenModifierLabels,
  formatMenuPrice,
  formatPkr,
  getItemName,
  isItemAvailable,
} from "@/components/menu/menu-utils";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartState;
  cartId: string;
  location: LocationConfig;
  brandName?: string;
  menu: MenuConfig;
  settings: SettingsConfig;
  groupOrderId?: string;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onAddRecommendation: (item: MenuItem) => void;
  onClearCart: () => void;
  onSetTip: (tipPercent: number, customTipPkr?: number) => void;
  onSetDeliveryAddress: (address: string) => void;
  onOpenOrderDetails?: () => void;
  onOpenOrderTime?: () => void;
}

const FALLBACK_UPSELL_IDS = TEMPLATE_CONFIG.identifiers.upsellItemIds;

export function CartDrawer({
  open,
  onClose,
  cart,
  cartId,
  location,
  brandName = "Shahi Darbar",
  menu,
  settings,
  groupOrderId,
  onUpdateQuantity,
  onRemoveItem,
  onAddRecommendation,
  onClearCart,
  onSetTip,
  onSetDeliveryAddress,
  onOpenOrderDetails,
  onOpenOrderTime,
}: CartDrawerProps) {
  const [recommendations, setRecommendations] = useState<MenuItem[]>([]);
  const [promoInput, setPromoInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [giftCardUsed, setGiftCardUsed] = useState<string | undefined>(undefined);
  const [giftCardBalancePkr, setGiftCardBalancePkr] = useState(0);
  const [promoFeedback, setPromoFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "card" | "gift_card" | "pay_at_store"
  >("card");
  const [customTipInput, setCustomTipInput] = useState(() =>
    typeof cart.customTipPkr === "number" ? String(cart.customTipPkr) : ""
  );
  const [isCustomTip, setIsCustomTip] = useState(
    () => typeof cart.customTipPkr === "number"
  );
  const cartCustomTipRef = React.useRef(cart.customTipPkr);
  cartCustomTipRef.current = cart.customTipPkr;

  useEffect(() => {
    if (!open) return;
    const savedCustomTip = cartCustomTipRef.current;
    if (typeof savedCustomTip === "number") {
      setIsCustomTip(true);
      setCustomTipInput(String(savedCustomTip));
    } else {
      setIsCustomTip(false);
      setCustomTipInput("");
    }
  }, [open]);

  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const handleClose = () => {
    if (confirmedOrder) setConfirmedOrder(null);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setConfirmedOrder(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Fetch "Goes well with" upsell rail from GET /api/storefront/carts/{cartId}/recommendations
  useEffect(() => {
    if (!open || cart.items.length === 0) return;

    let cancelled = false;
    const inCartIds = new Set(cart.items.map((i) => i.menuItemId));

    const computeLocalFallbacks = () => {
      const preferred = FALLBACK_UPSELL_IDS.map((id) =>
        menu.items.find((m) => m.id === id)
      ).filter(
        (m): m is MenuItem =>
          Boolean(m) &&
          !inCartIds.has(m!.id) &&
          isItemAvailable(m!, cart.locationSlug)
      );

      if (preferred.length >= 4) return preferred.slice(0, 6);

      const extras = menu.items.filter(
        (m) =>
          !inCartIds.has(m.id) &&
          isItemAvailable(m, cart.locationSlug) &&
          (m.category === "Tandoori Breads" ||
            m.category === "Chai, Lassi & Sharbat" ||
            m.category === "Botanical Coolers" ||
            m.category === "Mithai & Desserts" ||
            m.category === "Starters & Chaat") &&
          !preferred.some((p) => p.id === m.id)
      );
      return [...preferred, ...extras].slice(0, 6);
    };

    const loadRecommendations = async () => {
      try {
        const res = await fetch(
          `/api/storefront/carts/${encodeURIComponent(
            cartId
          )}/recommendations?location=${encodeURIComponent(cart.locationSlug)}`
        );
        if (res.ok) {
          const data = await res.json();
          const list: MenuItem[] = Array.isArray(data)
            ? data
            : Array.isArray(data.recommendations)
              ? data.recommendations
              : Array.isArray(data.items)
                ? data.items
                : [];
          const filtered = list.filter(
            (m) => !inCartIds.has(m.id) && isItemAvailable(m, cart.locationSlug)
          );
          if (!cancelled) {
            setRecommendations(
              filtered.length > 0 ? filtered.slice(0, 6) : computeLocalFallbacks()
            );
          }
          return;
        }
      } catch {
        // Fallback below
      }
      if (!cancelled) {
        setRecommendations(computeLocalFallbacks());
      }
    };

    loadRecommendations();
    return () => {
      cancelled = true;
    };
  }, [open, cart.items, cart.locationSlug, cartId, menu.items]);

  const subtotalPkr = useMemo(
    () =>
      cart.items.reduce(
        (sum, item) => sum + item.unitPricePkr * item.quantity,
        0
      ),
    [cart.items]
  );

  const eligibleSubtotalPkr = useMemo(
    () =>
      cart.items.reduce(
        (sum, item) =>
          item.notEligibleForPoints ? sum : sum + item.unitPricePkr * item.quantity,
        0
      ),
    [cart.items]
  );

  const appliedPromoRule =
    appliedCode && !giftCardUsed
      ? TEMPLATE_CONFIG.identifiers.promoCodes[appliedCode]
      : undefined;
  const promoMinShortfallPkr =
    appliedPromoRule &&
    typeof appliedPromoRule.minSubtotalPkr === "number" &&
    subtotalPkr < appliedPromoRule.minSubtotalPkr
      ? appliedPromoRule.minSubtotalPkr - subtotalPkr
      : 0;

  const promoDiscountPkr = useMemo(() => {
    if (!appliedPromoRule || subtotalPkr <= 0) return 0;
    if (
      typeof appliedPromoRule.minSubtotalPkr === "number" &&
      subtotalPkr < appliedPromoRule.minSubtotalPkr
    ) {
      return 0;
    }
    return appliedPromoRule.type === "percent"
      ? Math.min(subtotalPkr, Math.round((subtotalPkr * appliedPromoRule.value) / 100))
      : Math.min(subtotalPkr, Math.round(appliedPromoRule.value));
  }, [appliedPromoRule, subtotalPkr]);

  const taxablePkr = Math.max(0, subtotalPkr - promoDiscountPkr);
  const taxPkr = Math.round(taxablePkr * (settings.taxRate ?? 0.16));
  const deliveryFeePkr =
    cart.fulfillment === "delivery" && cart.items.length > 0
      ? settings.deliveryFeePkr ?? 250
      : 0;

  const tipPkr = useMemo(() => {
    if (cart.items.length === 0) return 0;
    if (typeof cart.customTipPkr === "number") {
      return Math.max(0, Math.round(cart.customTipPkr));
    }
    return Math.round((subtotalPkr * (cart.tipPercent ?? 10)) / 100);
  }, [cart.items.length, cart.customTipPkr, cart.tipPercent, subtotalPkr]);

  const preGiftTotalPkr = Math.max(
    0,
    taxablePkr + taxPkr + deliveryFeePkr + tipPkr
  );
  const giftCardAppliedPkr = giftCardUsed
    ? Math.min(preGiftTotalPkr, Math.max(0, giftCardBalancePkr))
    : 0;
  const effectiveDiscountPkr = promoDiscountPkr + giftCardAppliedPkr;
  const totalPkr = Math.max(0, preGiftTotalPkr - giftCardAppliedPkr);

  const eligibleAfterDiscountPkr = Math.max(
    0,
    eligibleSubtotalPkr - Math.min(eligibleSubtotalPkr, promoDiscountPkr)
  );
  const pointsPreview = Math.round(
    (eligibleAfterDiscountPkr / 100) * (settings.loyaltyPointsPerUnit ?? 10)
  );

  const hasNonEligibleItems = cart.items.some((i) => i.notEligibleForPoints);
  const orderingPaused =
    Boolean(settings.onlineOrderingPaused) || !location.orderingEnabled;
  const minDeliveryOrderPkr = settings.minDeliveryOrderPkr ?? 1500;
  const belowMinDelivery =
    cart.fulfillment === "delivery" && subtotalPkr < minDeliveryOrderPkr;

  const promoCodeKeys = Object.keys(TEMPLATE_CONFIG.identifiers.promoCodes);

  const handleApplyPromoOrGiftCard = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoFeedback({
        type: "error",
        text: "Enter a gift card or promo code.",
      });
      return;
    }

    const gcPrefix = `${TEMPLATE_CONFIG.identifiers.giftCardPrefix}-`;
    // Validate gift card balance against /api/gift-cards/balance
    if (code.startsWith(gcPrefix) || code.startsWith("GIFT-")) {
      try {
        const res = await fetch(
          `/api/gift-cards/balance?code=${encodeURIComponent(code)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          const card = data.giftCard ?? data;
          if (!card || card.active === false) {
            setPromoFeedback({
              type: "error",
              text: "This gift card is inactive.",
            });
            return;
          }
          if ((card.balancePkr ?? 0) <= 0) {
            setPromoFeedback({
              type: "error",
              text: `This gift card has a ${formatPkr(0)} remaining balance.`,
            });
            return;
          }
          const applied = Math.min(preGiftTotalPkr, card.balancePkr);
          setAppliedCode(code);
          setGiftCardUsed(code);
          setGiftCardBalancePkr(card.balancePkr);
          setPromoFeedback({
            type: "success",
            text: `Gift card applied (-${formatPkr(applied)})`,
          });
          return;
        }
        const errData = await res.json().catch(() => ({}));
        setPromoFeedback({
          type: "error",
          text: errData?.error || "Gift card code not found.",
        });
        return;
      } catch {
        setPromoFeedback({
          type: "error",
          text: "Unable to verify gift card balance right now.",
        });
        return;
      }
    }

    const promoRule = TEMPLATE_CONFIG.identifiers.promoCodes[code];
    if (promoRule) {
      if (promoRule.minSubtotalPkr && subtotalPkr < promoRule.minSubtotalPkr) {
        setPromoFeedback({
          type: "error",
          text: `${code} requires a minimum ${formatPkr(promoRule.minSubtotalPkr)} subtotal.`,
        });
        return;
      }
      const disc =
        promoRule.type === "percent"
          ? Math.min(subtotalPkr, Math.round((subtotalPkr * promoRule.value) / 100))
          : Math.min(subtotalPkr, promoRule.value);
      setAppliedCode(code);
      setGiftCardUsed(undefined);
      setGiftCardBalancePkr(0);
      setPromoFeedback({
        type: "success",
        text: `${code} applied (-${formatPkr(disc)})`,
      });
      return;
    }

    setPromoFeedback({
      type: "error",
      text: `Code not recognized. Try a valid gift card code, ${promoCodeKeys.join(", or ")}.`,
    });
  };

  const handleClearPromo = () => {
    setAppliedCode(null);
    setGiftCardUsed(undefined);
    setGiftCardBalancePkr(0);
    setPromoInput("");
    setPromoFeedback(null);
  };

  const handleSelectTipPreset = (pct: number) => {
    setIsCustomTip(false);
    setCustomTipInput("");
    onSetTip(pct, undefined);
  };

  const handleToggleCustomTip = () => {
    if (isCustomTip) {
      setIsCustomTip(false);
      setCustomTipInput("");
      const nextTipPercent =
        typeof cart.customTipPkr === "number"
          ? cart.tipPercent || 10
          : cart.tipPercent;
      onSetTip(nextTipPercent, undefined);
    } else {
      setIsCustomTip(true);
      if (typeof cart.customTipPkr === "number") {
        setCustomTipInput(String(cart.customTipPkr));
      }
    }
  };

  const handleCustomTipChange = (val: string) => {
    setCustomTipInput(val);
    const parsed = Number.parseFloat(val);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onSetTip(0, Math.min(100000, Math.round(parsed)));
    } else {
      onSetTip(0, 0);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (orderingPaused) {
      setCheckoutError(settings.pausedMessage || "Online ordering is currently paused.");
      return;
    }
    if (cart.items.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }
    if (belowMinDelivery) {
      setCheckoutError(
        `Minimum order for delivery is ${formatPkr(minDeliveryOrderPkr)}.`
      );
      return;
    }
    if (
      cart.fulfillment === "delivery" &&
      (!cart.deliveryAddress || cart.deliveryAddress.trim().length < 5)
    ) {
      setCheckoutError("Please enter your delivery street address.");
      return;
    }
    if (customerName.trim().length < 2) {
      setCheckoutError("Please enter your full name.");
      return;
    }
    if (customerPhone.trim().length < 7) {
      setCheckoutError("Please enter a valid phone number.");
      return;
    }
    if (!customerEmail.includes("@")) {
      setCheckoutError("Please enter a valid email address for your receipt.");
      return;
    }

    setSubmittingOrder(true);

    const payload = {
      locationSlug: cart.locationSlug,
      fulfillment: cart.fulfillment,
      scheduledFor: cart.scheduledFor,
      customer: {
        name: customerName.trim(),
        email: customerEmail.trim(),
        phone: customerPhone.trim(),
        deliveryAddress:
          cart.fulfillment === "delivery" ? cart.deliveryAddress?.trim() : undefined,
        deliveryInstructions:
          cart.fulfillment === "delivery" && deliveryInstructions.trim()
            ? deliveryInstructions.trim()
            : undefined,
      },
      items: cart.items,
      tipPercent: cart.customTipPkr !== undefined ? undefined : cart.tipPercent,
      customTipPkr: cart.customTipPkr,
      subtotalPkr,
      taxPkr,
      tipPkr,
      deliveryFeePkr,
      discountPkr: effectiveDiscountPkr,
      totalPkr,
      pointsEarned: pointsPreview,
      pointsRedeemed: 0,
      paymentMethod: giftCardUsed && totalPkr === 0 ? "gift_card" : paymentMethod,
      giftCardCode: giftCardUsed,
      promoCode: giftCardUsed ? undefined : appliedCode ?? undefined,
      groupOrderId,
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const created: OrderRecord = data.order ?? data;
        setConfirmedOrder(created);
        handleClearPromo();
        setIsCustomTip(false);
        setCustomTipInput("");
        onClearCart();
        setSubmittingOrder(false);
        return;
      }

      if (res.status !== 404) {
        const err = await res.json().catch(() => ({}));
        setCheckoutError(
          err.error ?? "Could not place order. Please review your details and retry."
        );
        setSubmittingOrder(false);
        return;
      }
    } catch {
      // Fallback receipt when /api/orders is unavailable in standalone UI mode
    }

    const nowIso = new Date().toISOString();
    const fallbackOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: `${TEMPLATE_CONFIG.identifiers.orderPrefix}-${Math.floor(100000 + Math.random() * 900000)}`,
      locationSlug: cart.locationSlug as LocationSlug,
      fulfillment: cart.fulfillment,
      scheduledFor: cart.scheduledFor,
      status: "received",
      customer: payload.customer,
      items: cart.items,
      subtotalPkr,
      taxPkr,
      tipPkr,
      deliveryFeePkr,
      discountPkr: effectiveDiscountPkr,
      totalPkr,
      pointsEarned: pointsPreview,
      pointsRedeemed: 0,
      paymentMethod: payload.paymentMethod,
      giftCardCodeUsed: giftCardUsed,
      groupOrderId,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setConfirmedOrder(fallbackOrder);
    handleClearPromo();
    setIsCustomTip(false);
    setCustomTipInput("");
    onClearCart();
    setSubmittingOrder(false);
  };

  if (!open) return null;

  const totalItemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px] print:hidden"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#0D0D0D] shadow-2xl print:max-w-none print:shadow-none">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 print:hidden">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-mercury-ui-brand-primary" />
            <h2 className="text-lg font-bold text-[#0D0D0D]">
              {confirmedOrder
                ? "Order Confirmation"
                : `Your Order (${totalItemCount})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] text-[#0D0D0D] transition hover:bg-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* CONFIRMED ORDER PRINTABLE RECEIPT */}
        {confirmedOrder ? (
          <div className="flex flex-1 flex-col overflow-y-auto p-5 sm:p-6">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-2.5 text-xl font-bold text-[#0D0D0D]">
                Thank you, {confirmedOrder.customer.name}!
              </h3>
              <p className="mt-1 text-xs text-gray-600">
                Your order has been sent to{" "}
                <strong>{brandName} - {location.shortName}</strong>.
              </p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#0D0D0D] shadow-xs">
                Order #{confirmedOrder.orderNumber}
              </div>
            </div>

            <div className="mt-5 space-y-4 rounded-xl border border-gray-200 bg-white p-4 text-sm">
              <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3 text-xs">
                <div>
                  <p className="font-semibold text-[#0D0D0D]">
                    {confirmedOrder.fulfillment === "delivery"
                      ? "Delivery to"
                      : "Pickup at"}
                  </p>
                  <p className="mt-0.5 text-gray-600">
                    {confirmedOrder.fulfillment === "delivery"
                      ? confirmedOrder.customer.deliveryAddress
                      : location.address}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-[#0D0D0D]">When</p>
                  <p className="mt-0.5 text-gray-600">
                    {confirmedOrder.scheduledFor ??
                      `ASAP (~${location.estimatedPrepMinutes} min)`}
                  </p>
                </div>
              </div>

              {/* Receipt Items */}
              <div className="space-y-3 border-b border-gray-100 pb-3">
                {confirmedOrder.items.map((item) => {
                  const modLines = flattenModifierLabels(item.selectedModifiers);
                  return (
                    <div key={item.id} className="flex justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-[#0D0D0D]">
                          {item.quantity}x {item.name}
                        </p>
                        {modLines.map((line, i) => (
                          <p key={i} className="text-gray-500">
                            {line}
                          </p>
                        ))}
                        {item.specialInstructions && (
                          <p className="italic text-gray-500">
                            Note: {item.specialInstructions}
                          </p>
                        )}
                      </div>
                      <span className="font-semibold text-[#0D0D0D]">
                        {formatPkr(item.unitPricePkr * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Receipt Totals */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPkr(confirmedOrder.subtotalPkr)}</span>
                </div>
                {confirmedOrder.discountPkr > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatPkr(confirmedOrder.discountPkr)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>{formatPkr(confirmedOrder.taxPkr)}</span>
                </div>
                {confirmedOrder.deliveryFeePkr > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery fee</span>
                    <span>{formatPkr(confirmedOrder.deliveryFeePkr)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Tip</span>
                  <span>{formatPkr(confirmedOrder.tipPkr)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-bold text-[#0D0D0D]">
                  <span>Total</span>
                  <span>{formatPkr(confirmedOrder.totalPkr)}</span>
                </div>
                {confirmedOrder.giftCardCodeUsed && (
                  <div className="flex justify-between text-emerald-700 pt-1">
                    <span>
                      {confirmedOrder.paymentMethod === "gift_card"
                        ? "Paid in full with Gift Card"
                        : "Gift Card Applied"}
                    </span>
                    <span className="font-mono font-semibold">
                      {confirmedOrder.giftCardCodeUsed}
                    </span>
                  </div>
                )}
              </div>

              {confirmedOrder.pointsEarned > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-mercury-ui-brand-primary/12 px-3 py-2 text-xs font-semibold text-mercury-ui-brand-dark">
                  <Award className="h-4 w-4 shrink-0" />
                  <span>
                    You earned {confirmedOrder.pointsEarned} {brandName} Rewards
                    points!
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-[#0D0D0D] transition hover:bg-[#F3F4F6]"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="flex-1 rounded-full bg-mercury-ui-brand-primary px-4 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-dark"
              >
                Done
              </button>
            </div>
          </div>
        ) : cart.items.length === 0 ? (
          /* EMPTY CART */
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3F4F6]">
              <ShoppingBag className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0D0D0D]">
              Your cart is empty
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-gray-500">
              Explore our menu from {brandName} - {location.shortName} and add
              your favorite dishes to get started.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-full bg-mercury-ui-brand-primary px-6 py-2.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-dark"
            >
              Browse menu
            </button>
          </div>
        ) : (
          /* POPULATED CART & CHECKOUT */
          <form
            onSubmit={handlePlaceOrder}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              {/* Paused Ordering Notice */}
              {orderingPaused && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    {settings.pausedMessage ||
                      "Online ordering is temporarily paused. Checkout is currently disabled."}
                  </span>
                </div>
              )}

              {/* Location & Fulfillment Summary */}
              <div className="rounded-xl bg-[#F3F4F6] p-3.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mercury-ui-brand-primary" />
                    <div>
                      <p className="font-semibold text-[#0D0D0D]">
                        {cart.fulfillment === "delivery" ? "Delivery" : "Pickup"} ·{" "}
                        {brandName} - {location.shortName}
                      </p>
                      <p className="mt-0.5 text-gray-600">
                        {cart.fulfillment === "delivery"
                          ? cart.deliveryAddress || "Add delivery street address"
                          : location.address}
                      </p>
                    </div>
                  </div>
                  {onOpenOrderDetails && (
                    <button
                      type="button"
                      onClick={onOpenOrderDetails}
                      className="shrink-0 font-semibold text-mercury-ui-brand-dark hover:underline"
                    >
                      Edit
                    </button>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-gray-200/80 pt-2.5">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock className="h-3.5 w-3.5 text-mercury-ui-brand-primary" />
                    <span>
                      {cart.scheduledFor ??
                        `ASAP (~${location.estimatedPrepMinutes} min)`}
                    </span>
                  </div>
                  {onOpenOrderTime && (
                    <button
                      type="button"
                      onClick={onOpenOrderTime}
                      className="font-semibold text-mercury-ui-brand-dark hover:underline"
                    >
                      Change
                    </button>
                  )}
                </div>
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-gray-200">
                {cart.items.map((item) => {
                  const modLines = flattenModifierLabels(item.selectedModifiers);
                  return (
                    <div key={item.id} className="flex gap-3 py-4 first:pt-0">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-16 w-16 shrink-0 rounded-lg bg-[#F3F4F6] object-cover"
                        />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#0D0D0D]">
                            {item.name}
                          </h3>
                          <span className="shrink-0 text-sm font-semibold text-[#0D0D0D]">
                            {formatPkr(item.unitPricePkr * item.quantity)}
                          </span>
                        </div>

                        {modLines.length > 0 && (
                          <ul className="mt-1 space-y-0.5 text-xs text-gray-600">
                            {modLines.map((line, idx) => (
                              <li key={idx}>{line}</li>
                            ))}
                          </ul>
                        )}

                        {item.specialInstructions && (
                          <p className="mt-1 text-xs italic text-gray-500">
                            Note: {item.specialInstructions}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-gray-200 bg-[#F3F4F6] p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.id, item.quantity - 1)
                              }
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-xs hover:bg-gray-100"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.id, item.quantity + 1)
                              }
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-xs hover:bg-gray-100"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* "Goes well with" Upsell Rail */}
              {recommendations.length > 0 && (
                <div className="border-t border-gray-200 pt-5">
                  <div className="mb-3 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-mercury-ui-brand-primary" />
                    <h3 className="text-sm font-bold text-[#0D0D0D]">
                      Goes well with
                    </h3>
                  </div>

                  <div className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
                    {recommendations.map((rec) => {
                      const recName = getItemName(rec, cart.locationSlug);
                      return (
                        <div
                          key={rec.id}
                          className="flex w-36 shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white p-2.5"
                        >
                          <div>
                            {rec.imageUrl && (
                              <img
                                src={rec.imageUrl}
                                alt={recName}
                                className="h-20 w-full rounded-lg bg-[#F3F4F6] object-cover"
                              />
                            )}
                            <p className="mt-2 line-clamp-1 text-xs font-semibold text-[#0D0D0D]">
                              {recName}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-600">
                              {formatMenuPrice(rec, cart.locationSlug)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onAddRecommendation(rec)}
                            className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#F3F4F6] py-1.5 text-xs font-semibold text-[#0D0D0D] transition hover:bg-mercury-ui-brand-primary hover:text-mercury-ui-brand-accessible-over-primary"
                          >
                            <Plus className="h-3 w-3" />
                            Add
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Gift Card / Promo Code */}
              <div className="border-t border-gray-200 pt-5">
                <label
                  htmlFor="cart-promo-input"
                  className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  <Tag className="h-3.5 w-3.5" />
                  Gift card or promo code
                </label>

                {appliedCode ? (
                  promoMinShortfallPkr > 0 ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs">
                      <span className="font-medium text-amber-900">
                        <span className="font-mono font-semibold">{appliedCode}</span>{" "}
                        needs {formatPkr(promoMinShortfallPkr)} more (min{" "}
                        {formatPkr(appliedPromoRule?.minSubtotalPkr ?? 0)})
                      </span>
                      <button
                        type="button"
                        onClick={handleClearPromo}
                        className="shrink-0 font-semibold text-amber-900 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs">
                      <span className="font-semibold text-emerald-800">
                        Applied: <span className="font-mono">{appliedCode}</span> (-
                        {formatPkr(effectiveDiscountPkr)})
                      </span>
                      <button
                        type="button"
                        onClick={handleClearPromo}
                        className="font-semibold text-emerald-800 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )
                ) : (
                  <div className="flex gap-2">
                    <input
                      id="cart-promo-input"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={`Enter code (e.g. ${promoCodeKeys.join(" or ")})`}
                      className="flex-1 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromoOrGiftCard}
                      className="rounded-xl bg-[#0D0D0D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-gray-800"
                    >
                      Apply
                    </button>
                  </div>
                )}

                {promoFeedback && !appliedCode && (
                  <p
                    className={`mt-1.5 text-xs font-medium ${
                      promoFeedback.type === "error"
                        ? "text-red-600"
                        : "text-emerald-700"
                    }`}
                  >
                    {promoFeedback.text}
                  </p>
                )}
              </div>

              {/* Tip Selector */}
              <div className="border-t border-gray-200 pt-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Add a tip
                  </span>
                  <span className="text-xs font-semibold text-[#0D0D0D]">
                    {formatPkr(tipPkr)}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {[0, 5, 10, 15, 20].map((pct) => {
                    const active =
                      !isCustomTip &&
                      cart.customTipPkr === undefined &&
                      cart.tipPercent === pct;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handleSelectTipPreset(pct)}
                        className={`rounded-lg border py-2 text-xs font-semibold transition ${
                          active
                            ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                            : "border-gray-200 bg-[#F3F4F6] text-[#0D0D0D] hover:bg-gray-200"
                        }`}
                      >
                        {pct === 0 ? "None" : `${pct}%`}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleCustomTip}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      isCustomTip
                        ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-[#F3F4F6]"
                    }`}
                  >
                    Custom tip
                  </button>
                  {isCustomTip && (
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-semibold text-gray-600">Rs.</span>
                      <input
                        type="number"
                        min="0"
                        max="100000"
                        step="50"
                        value={customTipInput}
                        onChange={(e) => handleCustomTipChange(e.target.value)}
                        placeholder="200"
                        className="w-24 rounded-lg border border-gray-300 px-2.5 py-1 text-xs text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 border-t border-gray-200 pt-5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPkr(subtotalPkr)}</span>
                </div>
                {promoDiscountPkr > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo ({appliedCode})</span>
                    <span>-{formatPkr(promoDiscountPkr)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>
                    Tax ({Math.round((settings.taxRate ?? 0.16) * 100)}%)
                  </span>
                  <span>{formatPkr(taxPkr)}</span>
                </div>
                {cart.fulfillment === "delivery" && (
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery fee</span>
                    <span>{formatPkr(deliveryFeePkr)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Tip</span>
                  <span>{formatPkr(tipPkr)}</span>
                </div>
                {giftCardAppliedPkr > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Gift card ({giftCardUsed})</span>
                    <span>-{formatPkr(giftCardAppliedPkr)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-gray-200 pt-2.5 text-base font-bold text-[#0D0D0D]">
                  <span>{giftCardAppliedPkr > 0 ? "Amount Due" : "Total"}</span>
                  <span>{formatPkr(totalPkr)}</span>
                </div>

                {/* Loyalty Points Preview */}
                <div className="mt-2 flex items-start gap-2 rounded-xl bg-mercury-ui-brand-primary/12 px-3.5 py-2.5 text-xs font-medium text-mercury-ui-brand-dark">
                  <Award className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <span>
                      You&apos;ll earn <strong>{pointsPreview} points</strong> with
                      this order
                    </span>
                    {hasNonEligibleItems && (
                      <p className="mt-0.5 text-[11px] opacity-85">
                        Family Platters are excluded from points earning.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact & Payment Fields */}
              <div className="space-y-3 border-t border-gray-200 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Contact & checkout details
                </h3>

                {cart.fulfillment === "delivery" && (
                  <>
                    <input
                      type="text"
                      required
                      value={cart.deliveryAddress ?? ""}
                      onChange={(e) => onSetDeliveryAddress(e.target.value)}
                      placeholder="Delivery street address *"
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={deliveryInstructions}
                      onChange={(e) => setDeliveryInstructions(e.target.value)}
                      placeholder="Gate code, drop-off note (optional)"
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
                    />
                  </>
                )}

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name *"
                  className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone number *"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email for receipt *"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
                  />
                </div>

                {/* Payment Method */}
                <div className="pt-1">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                    <CreditCard className="h-3.5 w-3.5" />
                    Payment method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        paymentMethod === "card"
                          ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                          : "border-gray-200 bg-[#F3F4F6] text-[#0D0D0D]"
                      }`}
                    >
                      Credit / Debit Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("pay_at_store")}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        paymentMethod === "pay_at_store"
                          ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                          : "border-gray-200 bg-[#F3F4F6] text-[#0D0D0D]"
                      }`}
                    >
                      Pay at Store
                    </button>
                  </div>
                </div>
              </div>

              {belowMinDelivery && (
                <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                  Add {formatPkr(minDeliveryOrderPkr - subtotalPkr)} more to meet
                  the {formatPkr(minDeliveryOrderPkr)} delivery minimum.
                </p>
              )}

              {checkoutError && (
                <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {checkoutError}
                </p>
              )}
            </div>

            {/* Sticky Checkout Footer */}
            <div className="border-t border-gray-200 bg-white px-5 py-4 print:hidden">
              <button
                type="submit"
                disabled={orderingPaused || belowMinDelivery || submittingOrder}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary px-5 py-3.5 text-sm font-bold text-mercury-ui-brand-accessible-over-primary shadow-sm transition hover:bg-mercury-ui-brand-dark disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
              >
                {orderingPaused
                  ? "Ordering Temporarily Paused"
                  : submittingOrder
                    ? "Placing Order..."
                    : `Place Order · ${formatPkr(totalPkr)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
