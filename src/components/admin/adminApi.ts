import { STORE_RUNTIME_KEYS } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { DEFAULT_MENU_CONFIG } from "@/data/menu-catalog";
import { formatPkr, parsePkrInput, pkrToInputValue } from "@/lib/format";
import type {
  CareerRecord,
  CateringRecord,
  DayOfWeek,
  GiftCardRecord,
  LocationSlug,
  LoyaltyAccount,
  MenuConfig,
  MenuItem,
  OrderRecord,
  ReservationRecord,
  RuntimeOperationsStore,
  SiteConfig,
} from "@/types/site";

export { formatPkr, parsePkrInput, pkrToInputValue };

export interface EnvStatus {
  adminKeyConfigured: boolean;
  sessionSecretConfigured: boolean;
  kvConfigured: boolean;
  stripeConfigured: boolean;
}

export interface AdminConfigBundle {
  siteConfig: SiteConfig;
  menuConfig: MenuConfig;
  envStatus: EnvStatus;
}

export interface AuthCheckResponse {
  authenticated: boolean;
}

export interface ApiErrorShape {
  error?: string;
  message?: string;
  retryAfterSeconds?: number;
}

export const DAYS_OF_WEEK: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function createFallbackSiteConfig(): SiteConfig {
  return structuredClone(DEFAULT_SITE_CONFIG);
}

export function createFallbackMenuConfig(): MenuConfig {
  return structuredClone(DEFAULT_MENU_CONFIG);
}

export function createEmptyOperationsStore(): RuntimeOperationsStore {
  return {
    orders: [],
    groupOrders: [],
    reservations: [],
    cateringInquiries: [],
    careerApplications: [],
    giftCards: [],
    loyaltyAccounts: [],
  };
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const obj = payload as ApiErrorShape;
    if (typeof obj.error === "string" && obj.error.trim()) return obj.error;
    if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
  }
  return fallback;
}

export async function checkAdminAuth(): Promise<boolean> {
  const res = await fetch("/api/admin/auth", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
  });
  if (!res.ok) return false;
  const data = await parseJsonSafe<AuthCheckResponse>(res);
  return Boolean(data?.authenticated);
}

export async function loginAdmin(adminKey: string): Promise<{ ok: true } | { ok: false; error: string; retryAfterSeconds?: number }> {
  const res = await fetch("/api/admin/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ adminKey }),
  });
  const data = await parseJsonSafe<ApiErrorShape & { authenticated?: boolean }>(res);
  if (!res.ok || data?.authenticated === false) {
    return {
      ok: false,
      error: extractErrorMessage(
        data,
        res.status === 429
          ? "Too many login attempts. Please wait before trying again."
          : "Invalid administrator key."
      ),
      retryAfterSeconds: data?.retryAfterSeconds,
    };
  }
  return { ok: true };
}

export async function logoutAdmin(): Promise<void> {
  await fetch("/api/admin/auth", {
    method: "DELETE",
    credentials: "same-origin",
  });
}

function isSiteConfigLike(val: unknown): val is SiteConfig {
  return Boolean(
    val &&
      typeof val === "object" &&
      "brand" in val &&
      "theme" in val &&
      "homepage" in val &&
      "locations" in val
  );
}

function isMenuConfigLike(val: unknown): val is MenuConfig {
  return Boolean(
    val &&
      typeof val === "object" &&
      "items" in val &&
      Array.isArray((val as MenuConfig).items) &&
      "categoriesByLocation" in val
  );
}

function normalizeEnvStatus(raw: unknown): EnvStatus {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Partial<EnvStatus>;
  return {
    adminKeyConfigured: Boolean(obj.adminKeyConfigured),
    sessionSecretConfigured: Boolean(obj.sessionSecretConfigured),
    kvConfigured: Boolean(obj.kvConfigured),
    stripeConfigured: Boolean(obj.stripeConfigured),
  };
}

export async function fetchAdminConfig(): Promise<AdminConfigBundle> {
  const res = await fetch("/api/admin/config", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
  });
  const payload = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(payload, "Failed to load site configuration."));
  }

  const fallbackSite = createFallbackSiteConfig();
  const fallbackMenu = createFallbackMenuConfig();

  let siteConfig: SiteConfig = fallbackSite;
  if (isSiteConfigLike(payload?.siteConfig)) {
    siteConfig = payload.siteConfig;
  } else if (isSiteConfigLike(payload?.config)) {
    siteConfig = payload.config;
  } else if (isSiteConfigLike(payload?.site)) {
    siteConfig = payload.site;
  } else if (isSiteConfigLike(payload)) {
    siteConfig = payload;
  }

  let menuConfig: MenuConfig = fallbackMenu;
  if (isMenuConfigLike(payload?.menuConfig)) {
    menuConfig = payload.menuConfig;
  } else if (isMenuConfigLike(payload?.menu)) {
    menuConfig = payload.menu;
  } else {
    try {
      const menuRes = await fetch("/api/admin/menu", {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (menuRes.ok) {
        const menuData = await parseJsonSafe<Record<string, unknown>>(menuRes);
        if (isMenuConfigLike(menuData)) {
          menuConfig = menuData;
        } else if (isMenuConfigLike(menuData?.menu)) {
          menuConfig = menuData.menu;
        } else if (isMenuConfigLike(menuData?.menuConfig)) {
          menuConfig = menuData.menuConfig;
        }
      }
    } catch {
      // Keep fallback empty menu if /api/admin/menu is unavailable
    }
  }

  const envStatus = normalizeEnvStatus(
    payload?.envStatus ?? payload?.env ?? payload?.environment ?? payload
  );

  return { siteConfig, menuConfig, envStatus };
}

function hexToRgbTriplet(hex: string): string | null {
  const cleaned = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return null;
  }
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : cleaned;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function applyThemeCssVariables(config: SiteConfig): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const { theme } = config;
  const pairs: Array<[string, string, boolean]> = [
    ["--mercury-ui-brand-primary", theme.brandPrimary, true],
    ["--mercury-ui-brand-light", theme.brandLight, true],
    ["--mercury-ui-brand-dark", theme.brandDark, true],
    [
      "--mercury-ui-brand-accessible-over-primary",
      theme.brandAccessibleOverPrimary,
      true,
    ],
    ["--mercury-ui-bg-primary", theme.bgPrimary, true],
    ["--mercury-ui-bg-tertiary", theme.bgTertiary, true],
    ["--mercury-ui-bg-secondary", theme.bgSecondary, true],
    ["--mercury-ui-bg-overlay", theme.bgOverlay, true],
    ["--mercury-ui-bg-blur-dark", theme.bgBlurDark, true],
    ["--mercury-ui-text-primary", theme.textPrimary, false],
    ["--mercury-ui-text-secondary", theme.textSecondary, false],
    ["--mercury-ui-text-placeholder", theme.textPlaceholder, false],
    ["--mercury-ui-border-input", theme.borderInput, false],
    ["--mercury-ui-border-input-focused", theme.borderInputFocused, false],
    ["--mercury-ui-divider", theme.bgSecondary, false],
    ["--mercury-ui-popover", theme.bgSecondary, false],
    ["--mercury-ui-success", theme.successColor, false],
    ["--mercury-ui-warning", theme.warningColor, false],
    ["--mercury-ui-danger", theme.dangerColor, false],
    ["--mercury-ui-info", theme.infoColor, false],
  ];

  for (const [varName, value, withRgb] of pairs) {
    if (!value) continue;
    root.style.setProperty(varName, value);
    if (withRgb) {
      const triplet = hexToRgbTriplet(value);
      if (triplet) {
        root.style.setProperty(`${varName}-rgb`, triplet);
      }
    }
  }
}

export function broadcastConfigUpdate(siteConfig: SiteConfig, menuConfig?: MenuConfig): void {
  applyThemeCssVariables(siteConfig);
  if (typeof window !== "undefined") {
    const detail = { siteConfig, menuConfig };
    window.dispatchEvent(
      new CustomEvent(STORE_RUNTIME_KEYS.configUpdatedEvent, { detail })
    );
    try {
      const channel = new BroadcastChannel(
        STORE_RUNTIME_KEYS.configBroadcastChannel
      );
      channel.postMessage({ type: "refresh", siteConfig, menuConfig });
      channel.close();
    } catch {
      // BroadcastChannel unsupported
    }
  }
}

export async function saveAdminSiteConfig(
  siteConfig: SiteConfig,
  menuConfig?: MenuConfig
): Promise<AdminConfigBundle | null> {
  const attempt = async (body: unknown) =>
    fetch("/api/admin/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    });

  let res = await attempt(
    menuConfig ? { siteConfig, menuConfig } : { siteConfig }
  );

  // If the endpoint expects raw SiteConfig directly rather than wrapped { siteConfig }
  if (res.status === 400 || res.status === 422) {
    const retryRes = await attempt(siteConfig);
    if (retryRes.ok) {
      res = retryRes;
    }
  }

  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to save configuration."));
  }

  broadcastConfigUpdate(siteConfig, menuConfig);

  if (data && (isSiteConfigLike(data.siteConfig) || isSiteConfigLike(data.config))) {
    const nextSite = isSiteConfigLike(data.siteConfig)
      ? data.siteConfig
      : (data.config as SiteConfig);
    const nextMenu = isMenuConfigLike(data.menuConfig)
      ? data.menuConfig
      : menuConfig ?? createFallbackMenuConfig();
    return {
      siteConfig: nextSite,
      menuConfig: nextMenu,
      envStatus: normalizeEnvStatus(data.envStatus ?? data.env),
    };
  }
  return null;
}

export type MenuMutationPayload =
  | { action: "create_item"; item: MenuItem }
  | { action: "update_item"; id: string; item: Partial<MenuItem> }
  | { action: "delete_item"; id: string }
  | {
      action: "reorder_categories";
      location: LocationSlug;
      categories: string[];
      categorySubtitles?: Record<string, string>;
    }
  | { action: "replace_menu"; menuConfig: MenuConfig };

export async function mutateAdminMenu(
  mutation: MenuMutationPayload,
  nextFullMenuConfig?: MenuConfig
): Promise<MenuConfig> {
  const res = await fetch("/api/admin/menu", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(mutation),
  });

  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to update menu."));
  }

  if (isMenuConfigLike(data?.menuConfig)) return data.menuConfig;
  if (isMenuConfigLike(data?.menu)) return data.menu;
  if (isMenuConfigLike(data)) return data;
  return nextFullMenuConfig ?? createFallbackMenuConfig();
}

export async function fetchAdminSubmissions(): Promise<RuntimeOperationsStore> {
  const res = await fetch("/api/admin/submissions", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to load operations data."));
  }

  const root =
    (data?.submissions as Record<string, unknown> | undefined) ??
    (data?.store as Record<string, unknown> | undefined) ??
    data ??
    {};

  let giftCards = Array.isArray(root.giftCards) ? (root.giftCards as GiftCardRecord[]) : [];
  try {
    const gcRes = await fetch("/api/admin/gift-cards", {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    });
    if (gcRes.ok) {
      const gcData = await parseJsonSafe<Record<string, unknown> | GiftCardRecord[]>(gcRes);
      if (Array.isArray(gcData)) {
        giftCards = gcData;
      } else if (gcData && Array.isArray(gcData.giftCards)) {
        giftCards = gcData.giftCards as GiftCardRecord[];
      }
    }
  } catch {
    // Keep giftCards from submissions endpoint
  }

  return {
    orders: Array.isArray(root.orders) ? (root.orders as OrderRecord[]) : [],
    groupOrders: Array.isArray(root.groupOrders) ? (root.groupOrders as RuntimeOperationsStore["groupOrders"]) : [],
    reservations: Array.isArray(root.reservations)
      ? (root.reservations as ReservationRecord[])
      : [],
    cateringInquiries: Array.isArray(root.cateringInquiries)
      ? (root.cateringInquiries as CateringRecord[])
      : [],
    careerApplications: Array.isArray(root.careerApplications)
      ? (root.careerApplications as CareerRecord[])
      : [],
    giftCards,
    loyaltyAccounts: Array.isArray(root.loyaltyAccounts)
      ? (root.loyaltyAccounts as LoyaltyAccount[])
      : [],
  };
}

export async function updateSubmissionStatus(
  type: "order" | "groupOrder" | "reservation" | "catering" | "career",
  id: string,
  status: string
): Promise<void> {
  const res = await fetch("/api/admin/submissions", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ type, id, status }),
  });
  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to update status."));
  }
}

export async function adjustLoyaltyPoints(
  id: string,
  pointsDelta: number,
  description?: string
): Promise<LoyaltyAccount | null> {
  const res = await fetch("/api/admin/submissions", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ type: "loyalty", id, pointsDelta, description }),
  });
  const data = await parseJsonSafe<{ record?: LoyaltyAccount }>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to adjust loyalty points."));
  }
  return data?.record ?? null;
}

export async function deleteSubmissionEntry(
  type: "order" | "groupOrder" | "reservation" | "catering" | "career" | "loyalty",
  id: string
): Promise<void> {
  const res = await fetch(
    `/api/admin/submissions?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ type, id }),
    }
  );
  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to delete entry."));
  }
}

export async function updateGiftCardRecord(payload: {
  id: string;
  balancePkr?: number;
  active?: boolean;
}): Promise<GiftCardRecord | null> {
  const res = await fetch("/api/admin/gift-cards", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to update gift card."));
  }
  if (data?.giftCard && typeof data.giftCard === "object") {
    return data.giftCard as GiftCardRecord;
  }
  return null;
}

export async function issueComplimentaryGiftCard(payload: {
  amountPkr?: number;
  initialAmountPkr?: number;
  recipientName: string;
  recipientEmail: string;
  purchaserName?: string;
  purchaserEmail?: string;
  themeId: string;
  message?: string;
}): Promise<GiftCardRecord | null> {
  const amountPkr = payload.amountPkr ?? payload.initialAmountPkr ?? 0;
  const res = await fetch("/api/admin/gift-cards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({
      amountPkr,
      recipientName: payload.recipientName,
      recipientEmail: payload.recipientEmail,
      themeId: payload.themeId,
      ...(payload.message ? { message: payload.message } : {}),
    }),
  });
  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to issue complimentary gift card."));
  }
  if (data?.giftCard && typeof data.giftCard === "object") {
    return data.giftCard as GiftCardRecord;
  }
  return null;
}

export async function fetchFullBackup(): Promise<{
  siteConfig: SiteConfig;
  menuConfig: MenuConfig;
  ops?: RuntimeOperationsStore;
}> {
  const res = await fetch("/api/admin/reset", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = await parseJsonSafe<{
    backup?: {
      siteConfig: SiteConfig;
      menuConfig: MenuConfig;
      ops?: RuntimeOperationsStore;
    };
  }>(res);
  if (!res.ok || !data?.backup) {
    throw new Error(extractErrorMessage(data, "Failed to export backup."));
  }
  return data.backup;
}

export async function importBackupStore(backup: {
  siteConfig?: SiteConfig;
  menuConfig?: MenuConfig;
  ops?: RuntimeOperationsStore;
}): Promise<{ siteConfig: SiteConfig; menuConfig: MenuConfig }> {
  const res = await fetch("/api/admin/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ action: "import", backup }),
  });
  const data = await parseJsonSafe<{
    siteConfig?: SiteConfig;
    menuConfig?: MenuConfig;
  }>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to import backup."));
  }
  return {
    siteConfig: data?.siteConfig ?? backup.siteConfig ?? createFallbackSiteConfig(),
    menuConfig: data?.menuConfig ?? backup.menuConfig ?? createFallbackMenuConfig(),
  };
}

export async function resetAllConfigToDefaults(): Promise<AdminConfigBundle> {
  const res = await fetch("/api/admin/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ action: "reset_all", includeMenu: true }),
  });
  const data = await parseJsonSafe<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, "Failed to reset to default configuration."));
  }
  return fetchAdminConfig();
}

export function validateImportedConfigJson(rawText: string): {
  valid: boolean;
  siteConfig?: SiteConfig;
  menuConfig?: MenuConfig;
  ops?: RuntimeOperationsStore;
  error?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: "Invalid JSON syntax. Please check braces and quotes." };
  }

  if (!parsed || typeof parsed !== "object") {
    return { valid: false, error: "JSON root must be an object." };
  }

  const obj = parsed as Record<string, unknown>;
  const candidateSite = isSiteConfigLike(obj.siteConfig)
    ? obj.siteConfig
    : isSiteConfigLike(obj.config)
      ? obj.config
      : isSiteConfigLike(obj)
        ? obj
        : null;

  if (!candidateSite) {
    return {
      valid: false,
      error:
        "Missing required SiteConfig sections (brand, theme, homepage, locations).",
    };
  }

  if (!candidateSite.pages || !candidateSite.settings) {
    return {
      valid: false,
      error: "SiteConfig must include 'pages' and 'settings' objects.",
    };
  }

  const candidateMenu = isMenuConfigLike(obj.menuConfig)
    ? obj.menuConfig
    : isMenuConfigLike(obj.menu)
      ? obj.menu
      : undefined;

  const candidateOps =
    obj.ops && typeof obj.ops === "object"
      ? (obj.ops as RuntimeOperationsStore)
      : undefined;

  return {
    valid: true,
    siteConfig: candidateSite,
    menuConfig: candidateMenu,
    ops: candidateOps,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
