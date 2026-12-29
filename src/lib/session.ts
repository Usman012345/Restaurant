import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import {
  isValidLocationSlug,
  STORE_RUNTIME_KEYS,
  TEMPLATE_CONFIG,
} from "@/config/site.config";
import type { CartItem, CartState, FulfillmentType, LocationSlug } from "@/types/site";

export const CART_COOKIE_NAME = STORE_RUNTIME_KEYS.cartCookieName;
export const USER_COOKIE_NAME = STORE_RUNTIME_KEYS.userCookieName;

const CART_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const USER_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const DEFAULT_LOCATION = TEMPLATE_CONFIG.regional.defaultLocationSlug;

export interface CartSession extends CartState {
  cartId: string;
  location: LocationSlug;
  orderType: FulfillmentType;
  scheduledTime: string | null;
}

export interface UserSession {
  accountId: string;
  phone: string;
  name?: string;
  email?: string;
  iat: number;
}

interface SignedEnvelope<T> {
  d: T;
  exp?: number;
}

declare global {
  var __restaurantEphemeralSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) {
    return envSecret;
  }

  const adminKey = process.env.ADMIN_KEY?.trim();
  if (adminKey) {
    return crypto
      .createHmac("sha256", adminKey)
      .update(STORE_RUNTIME_KEYS.sessionKeySalt)
      .digest("hex");
  }

  if (!globalThis.__restaurantEphemeralSessionSecret) {
    globalThis.__restaurantEphemeralSessionSecret = crypto
      .randomBytes(32)
      .toString("hex");
  }
  return globalThis.__restaurantEphemeralSessionSecret;
}

export function signToken<T>(payload: T, ttlSeconds?: number): string {
  const envelope: SignedEnvelope<T> = {
    d: payload,
    ...(typeof ttlSeconds === "number" && ttlSeconds > 0
      ? { exp: Date.now() + ttlSeconds * 1000 }
      : {}),
  };

  const encoded = Buffer.from(JSON.stringify(envelope), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded, "utf8")
    .digest("base64url");

  return `${encoded}.${signature}`;
}

export function verifyToken<T>(token: string | undefined | null): T | null {
  if (!token || typeof token !== "string") {
    return null;
  }

  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0 || dotIndex === token.length - 1) {
    return null;
  }

  const encoded = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded, "utf8")
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedEnvelope<T>;
    if (!parsed || typeof parsed !== "object" || !("d" in parsed)) {
      return null;
    }
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) {
      return null;
    }
    return parsed.d;
  } catch {
    return null;
  }
}

export function createEmptyCart(
  locationSlug: LocationSlug = DEFAULT_LOCATION,
  fulfillment: FulfillmentType = "pickup",
  cartId: string = crypto.randomUUID()
): CartSession {
  return {
    cartId,
    locationSlug,
    location: locationSlug,
    fulfillment,
    orderType: fulfillment,
    scheduledFor: null,
    scheduledTime: null,
    deliveryAddress: undefined,
    items: [],
    tipPercent: 10,
    customTipPkr: undefined,
    promoCode: undefined,
    redeemPoints: undefined,
  };
}

export function normalizeCartSession(raw: Partial<CartSession> | null | undefined): CartSession {
  const rawLocation = raw?.locationSlug ?? raw?.location;
  const locationSlug: LocationSlug =
    typeof rawLocation === "string" && isValidLocationSlug(rawLocation)
      ? rawLocation
      : DEFAULT_LOCATION;

  const rawFulfillment = raw?.fulfillment ?? raw?.orderType;
  const fulfillment: FulfillmentType =
    rawFulfillment === "delivery" || rawFulfillment === "pickup"
      ? rawFulfillment
      : "pickup";

  const scheduledFor =
    raw?.scheduledFor !== undefined
      ? raw.scheduledFor
      : raw?.scheduledTime !== undefined
        ? raw.scheduledTime
        : null;

  const items: CartItem[] = Array.isArray(raw?.items) ? raw.items : [];

  return {
    cartId:
      typeof raw?.cartId === "string" && raw.cartId.trim().length > 0
        ? raw.cartId.trim()
        : crypto.randomUUID(),
    locationSlug,
    location: locationSlug,
    fulfillment,
    orderType: fulfillment,
    scheduledFor: typeof scheduledFor === "string" ? scheduledFor : null,
    scheduledTime: typeof scheduledFor === "string" ? scheduledFor : null,
    deliveryAddress:
      typeof raw?.deliveryAddress === "string" && raw.deliveryAddress.trim().length > 0
        ? raw.deliveryAddress.trim()
        : undefined,
    items,
    tipPercent:
      typeof raw?.tipPercent === "number" && Number.isFinite(raw.tipPercent) && raw.tipPercent >= 0
        ? raw.tipPercent
        : 10,
    customTipPkr:
      typeof raw?.customTipPkr === "number" &&
      Number.isFinite(raw.customTipPkr) &&
      raw.customTipPkr >= 0
        ? Math.round(raw.customTipPkr)
        : undefined,
    promoCode:
      typeof raw?.promoCode === "string" && raw.promoCode.trim().length > 0
        ? raw.promoCode.trim().toUpperCase()
        : undefined,
    redeemPoints:
      typeof raw?.redeemPoints === "number" &&
      Number.isFinite(raw.redeemPoints) &&
      raw.redeemPoints > 0
        ? Math.floor(raw.redeemPoints)
        : undefined,
  };
}

export async function getCartSession(): Promise<CartSession> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(CART_COOKIE_NAME)?.value;
  const decoded = verifyToken<Partial<CartSession>>(rawToken);
  return normalizeCartSession(decoded);
}

export function setCartCookieOnResponse(
  response: NextResponse,
  cart: CartSession
): void {
  const normalized = normalizeCartSession(cart);
  const token = signToken(normalized, CART_COOKIE_TTL_SECONDS);
  response.cookies.set(CART_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: CART_COOKIE_TTL_SECONDS,
  });
}

export function clearCartCookieOnResponse(
  response: NextResponse,
  locationSlug: LocationSlug = DEFAULT_LOCATION,
  fulfillment: FulfillmentType = "pickup"
): void {
  const empty = createEmptyCart(locationSlug, fulfillment);
  setCartCookieOnResponse(response, empty);
}

export async function getUserSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(USER_COOKIE_NAME)?.value;
  const decoded = verifyToken<UserSession>(rawToken);
  if (!decoded || typeof decoded.accountId !== "string" || typeof decoded.phone !== "string") {
    return null;
  }
  return decoded;
}

export function setUserCookieOnResponse(
  response: NextResponse,
  user: UserSession
): void {
  const token = signToken(user, USER_COOKIE_TTL_SECONDS);
  response.cookies.set(USER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: USER_COOKIE_TTL_SECONDS,
  });
}

export function clearUserCookieOnResponse(response: NextResponse): void {
  response.cookies.set(USER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}
