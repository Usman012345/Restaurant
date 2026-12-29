import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import {
  PricingError,
  computeCartTotals,
  formatPkr,
  repriceCartItems,
  resolveMenuItemSelection,
} from "@/lib/pricing";
import {
  clearCartCookieOnResponse,
  getCartSession,
  getUserSession,
} from "@/lib/session";
import {
  getMenuConfig,
  getOpsStore,
  getSiteConfig,
  mutateOpsStore,
} from "@/lib/store";
import {
  formatZodError,
  normalizePhone,
  orderCheckoutSchema,
} from "@/lib/validation";
import type { CartItem, OrderRecord } from "@/types/site";

export const dynamic = "force-dynamic";

class OrderRouteError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function GET() {
  try {
    const user = await getUserSession();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required to view order history." },
        { status: 401 }
      );
    }

    const ops = await getOpsStore();
    const normalizedUserPhone = normalizePhone(user.phone);
    const orders = ops.orders
      .filter(
        (order) =>
          normalizePhone(order.customer.phone) === normalizedUserPhone ||
          (user.email &&
            order.customer.email.toLowerCase() === user.email.toLowerCase())
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return NextResponse.json(
      { orders },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = orderCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const [cart, siteConfig, menuConfig, userSession] = await Promise.all([
      getCartSession(),
      getSiteConfig(),
      getMenuConfig(),
      getUserSession(),
    ]);

    const locationSlug = data.locationSlug ?? cart.locationSlug;
    const fulfillment = data.fulfillment ?? cart.fulfillment;
    const scheduledFor =
      data.scheduledFor !== undefined ? data.scheduledFor : cart.scheduledFor;

    if (siteConfig.settings.onlineOrderingPaused) {
      return NextResponse.json(
        { error: siteConfig.settings.pausedMessage },
        { status: 503 }
      );
    }

    const locationConfig = siteConfig.locations[locationSlug];
    if (!locationConfig?.orderingEnabled) {
      return NextResponse.json(
        {
          error: `Online ordering is currently disabled for ${locationConfig?.name ?? locationSlug}.`,
        },
        { status: 503 }
      );
    }

    const deliveryAddress =
      data.customer.deliveryAddress?.trim() || cart.deliveryAddress?.trim();
    if (fulfillment === "delivery" && !deliveryAddress) {
      return NextResponse.json(
        { error: "Delivery address is required for delivery orders." },
        { status: 400 }
      );
    }

    // Build authoritative server-priced items in whole PKR rupees
    let items: CartItem[] = [];
    if (data.items && data.items.length > 0) {
      items = data.items.map((itemInput) =>
        resolveMenuItemSelection({
          menuConfig,
          menuItemId: itemInput.menuItemId,
          locationSlug,
          quantity: itemInput.quantity,
          rawModifiers: itemInput.selectedModifiers,
          specialInstructions: itemInput.specialInstructions,
        })
      );
    } else if (cart.items.length > 0) {
      items = repriceCartItems(menuConfig, locationSlug, cart.items);
    } else if (data.groupOrderId) {
      const snapshotOps = await getOpsStore();
      const groupOrder = snapshotOps.groupOrders.find(
        (g) => g.id === data.groupOrderId || g.shareCode === data.groupOrderId
      );
      if (groupOrder) {
        const rawGroupItems = groupOrder.participants.flatMap((p) =>
          p.items.map((item) => ({ ...item, addedByName: item.addedByName || p.name }))
        );
        items = repriceCartItems(menuConfig, locationSlug, rawGroupItems);
      }
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty. Please add items before checking out." },
        { status: 400 }
      );
    }

    const tipPercent = data.tipPercent ?? cart.tipPercent;
    const customTipPkr =
      data.customTipPkr !== undefined
        ? data.customTipPkr
        : data.tipPercent !== undefined
          ? undefined
          : cart.customTipPkr;
    const promoCode = data.promoCode ?? cart.promoCode;
    const requestedRedeemPoints = data.redeemPoints ?? cart.redeemPoints ?? 0;

    if (requestedRedeemPoints > 0 && !userSession) {
      return NextResponse.json(
        { error: `Please sign in to redeem ${siteConfig.brand.name} Rewards points.` },
        { status: 401 }
      );
    }

    const result = await mutateOpsStore((ops) => {
      const account = userSession
        ? ops.loyaltyAccounts.find((a) => a.id === userSession.accountId)
        : undefined;

      const availablePoints = account ? account.pointsBalance : 0;
      if (requestedRedeemPoints > availablePoints) {
        throw new OrderRouteError(
          `Requested ${requestedRedeemPoints} points exceeds your available balance of ${availablePoints} points.`,
          400
        );
      }

      const totals = computeCartTotals(
        {
          items,
          fulfillment,
          tipPercent,
          customTipPkr,
          promoCode,
          redeemPoints: requestedRedeemPoints,
        },
        siteConfig.settings,
        { availableLoyaltyPoints: availablePoints }
      );

      if (
        fulfillment === "delivery" &&
        totals.subtotalPkr < siteConfig.settings.minDeliveryOrderPkr
      ) {
        throw new OrderRouteError(
          `Minimum subtotal for delivery is ${formatPkr(siteConfig.settings.minDeliveryOrderPkr)}.`,
          400
        );
      }

      let finalTotalPkr = totals.totalPkr;
      let finalDiscountPkr = totals.discountPkr;
      let giftCardCodeUsed: string | undefined;
      let giftCardAppliedPkr = 0;
      let giftCardRemainingBalancePkr: number | undefined;

      if (data.paymentMethod === "gift_card" && !data.giftCardCode) {
        throw new OrderRouteError(
          "Please enter a gift card code to pay by gift card.",
          400
        );
      }

      if (data.giftCardCode) {
        const normalizedCode = data.giftCardCode.trim().toUpperCase();
        const card = ops.giftCards.find(
          (gc) => gc.code.toUpperCase() === normalizedCode
        );
        if (!card || !card.active) {
          throw new OrderRouteError(
            "Gift card code was not found or is inactive.",
            400
          );
        }
        if (card.balancePkr <= 0) {
          throw new OrderRouteError(
            `This gift card has a ${formatPkr(0)} balance.`,
            400
          );
        }

        if (data.paymentMethod === "gift_card") {
          if (card.balancePkr < finalTotalPkr) {
            throw new OrderRouteError(
              `Gift card balance (${formatPkr(card.balancePkr)}) is insufficient for order total (${formatPkr(finalTotalPkr)}).`,
              400
            );
          }
          giftCardAppliedPkr = finalTotalPkr;
          card.balancePkr -= giftCardAppliedPkr;
        } else {
          giftCardAppliedPkr = Math.min(card.balancePkr, finalTotalPkr);
          card.balancePkr -= giftCardAppliedPkr;
          finalDiscountPkr += giftCardAppliedPkr;
          finalTotalPkr = Math.max(0, finalTotalPkr - giftCardAppliedPkr);
        }

        giftCardCodeUsed = card.code;
        giftCardRemainingBalancePkr = card.balancePkr;
      }

      const now = new Date().toISOString();
      const orderId = crypto.randomUUID();
      const orderNumber = `${TEMPLATE_CONFIG.identifiers.orderPrefix}-${Math.floor(
        100000 + Math.random() * 900000
      )}`;

      const order: OrderRecord = {
        id: orderId,
        orderNumber,
        locationSlug,
        fulfillment,
        scheduledFor: scheduledFor ?? null,
        status: "received",
        customer: {
          name: data.customer.name,
          email: data.customer.email,
          phone: normalizePhone(data.customer.phone),
          ...(deliveryAddress ? { deliveryAddress } : {}),
          ...(data.customer.deliveryInstructions
            ? { deliveryInstructions: data.customer.deliveryInstructions }
            : {}),
        },
        items,
        subtotalPkr: totals.subtotalPkr,
        taxPkr: totals.taxPkr,
        tipPkr: totals.tipPkr,
        deliveryFeePkr: totals.deliveryFeePkr,
        discountPkr: finalDiscountPkr,
        totalPkr: finalTotalPkr,
        pointsEarned: totals.pointsEarned,
        pointsRedeemed: totals.pointsRedeemed,
        paymentMethod: data.paymentMethod,
        ...(giftCardCodeUsed ? { giftCardCodeUsed } : {}),
        ...(data.groupOrderId ? { groupOrderId: data.groupOrderId } : {}),
        createdAt: now,
        updatedAt: now,
      };

      ops.orders.unshift(order);

      if (data.groupOrderId) {
        const groupOrder = ops.groupOrders.find(
          (g) => g.id === data.groupOrderId || g.shareCode === data.groupOrderId
        );
        if (groupOrder) {
          groupOrder.status = "submitted";
        }
      }

      if (account) {
        if (totals.pointsRedeemed > 0) {
          account.pointsBalance = Math.max(
            0,
            account.pointsBalance - totals.pointsRedeemed
          );
          account.transactions.unshift({
            id: crypto.randomUUID(),
            type: "redeem",
            points: -totals.pointsRedeemed,
            description: `Redeemed on order ${orderNumber}`,
            orderId,
            createdAt: now,
          });
        }

        if (totals.pointsEarned > 0) {
          account.pointsBalance += totals.pointsEarned;
          account.lifetimePoints += totals.pointsEarned;
          account.transactions.unshift({
            id: crypto.randomUUID(),
            type: "earn",
            points: totals.pointsEarned,
            description: `Earned on order ${orderNumber}`,
            orderId,
            createdAt: now,
          });
        }
        account.updatedAt = now;
      }

      return {
        order,
        giftCardAppliedPkr,
        giftCardRemainingBalancePkr,
        loyaltyPointsBalance: account?.pointsBalance ?? null,
      };
    });

    const response = NextResponse.json(
      {
        order: result.order,
        receipt: {
          orderNumber: result.order.orderNumber,
          estimatedPrepMinutes: locationConfig.estimatedPrepMinutes,
          giftCardAppliedPkr: result.giftCardAppliedPkr,
          giftCardRemainingBalancePkr: result.giftCardRemainingBalancePkr,
          loyaltyPointsBalance: result.loyaltyPointsBalance,
        },
      },
      { status: 201 }
    );
    clearCartCookieOnResponse(response, locationSlug, fulfillment);
    return response;
  } catch (error) {
    if (error instanceof PricingError || error instanceof OrderRouteError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to process order." },
      { status: 500 }
    );
  }
}
