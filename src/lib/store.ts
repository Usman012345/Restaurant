import {
  LOCATION_SLUGS,
  STORE_RUNTIME_KEYS,
  TEMPLATE_CONFIG,
} from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { DEFAULT_MENU_CONFIG } from "@/data/menu-catalog";
import type {
  GiftCardRecord,
  MenuConfig,
  RuntimeOperationsStore,
  SiteConfig,
} from "@/types/site";

export interface PersistedAppStore {
  schemaVersion: number;
  siteConfig: SiteConfig;
  menuConfig: MenuConfig;
  ops: RuntimeOperationsStore;
}

const STORE_KEY = STORE_RUNTIME_KEYS.kvStoreKey;
const CURRENT_SCHEMA_VERSION = TEMPLATE_CONFIG.storeSchemaVersion;

const SEEDED_GIFT_CARDS: GiftCardRecord[] = [
  {
    id: "gc-seed-1998-gold",
    code: "SDGC-1998-GOLD",
    themeId: "gift-card",
    initialAmountPkr: 5000,
    balancePkr: 5000,
    serviceFeePkr: 250,
    totalChargedPkr: 5250,
    purchaserName: "Shahi Darbar Concierge",
    purchaserEmail: TEMPLATE_CONFIG.regional.contactEmail,
    recipientName: "Valued Guest",
    recipientEmail: "guest@shahidarbar.example",
    message: "Lahori Mughlai & Karahi heritage since 1998 — enjoy a royal dastarkhwan on us.",
    active: true,
    createdAt: "2026-01-01T12:00:00.000Z",
  },
  {
    id: "gc-seed-2026-demo",
    code: "SDGC-2026-DEMO",
    themeId: "happy-birthday",
    initialAmountPkr: 2500,
    balancePkr: 2500,
    serviceFeePkr: 125,
    totalChargedPkr: 2625,
    purchaserName: "Shahi Darbar Rewards",
    purchaserEmail: TEMPLATE_CONFIG.regional.contactEmail,
    recipientName: "Demo Tester",
    recipientEmail: "demo@shahidarbar.example",
    message: "Demo PKR gift card ready for balance checks and checkout testing.",
    active: true,
    createdAt: "2026-01-02T12:00:00.000Z",
  },
];

declare global {
  var __restaurantAppStore: PersistedAppStore | undefined;
  var __restaurantAppStoreLock: Promise<void> | undefined;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function createInitialOpsStore(): RuntimeOperationsStore {
  return {
    orders: [],
    groupOrders: [],
    reservations: [],
    cateringInquiries: [],
    careerApplications: [],
    giftCards: clone(SEEDED_GIFT_CARDS),
    loyaltyAccounts: [],
  };
}

function createInitialAppStore(): PersistedAppStore {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    siteConfig: clone(DEFAULT_SITE_CONFIG),
    menuConfig: clone(DEFAULT_MENU_CONFIG),
    ops: createInitialOpsStore(),
  };
}

function hasCompatibleLocations(candidate: Partial<PersistedAppStore>): boolean {
  const locs = candidate.siteConfig?.locations;
  if (!locs || typeof locs !== "object") return false;
  return LOCATION_SLUGS.every((slug) => Boolean(locs[slug]));
}

function normalizeStore(raw: unknown): PersistedAppStore {
  const defaults = createInitialAppStore();
  if (!raw || typeof raw !== "object") {
    return defaults;
  }

  const candidate = raw as Partial<PersistedAppStore>;

  // Automatically replace legacy/incompatible store schemas (e.g. pre-migration USD/paisa data)
  if (
    candidate.schemaVersion !== CURRENT_SCHEMA_VERSION ||
    !hasCompatibleLocations(candidate)
  ) {
    return defaults;
  }

  const siteConfig =
    candidate.siteConfig && typeof candidate.siteConfig === "object"
      ? {
          ...defaults.siteConfig,
          ...candidate.siteConfig,
          brand: { ...defaults.siteConfig.brand, ...candidate.siteConfig.brand },
          theme: { ...defaults.siteConfig.theme, ...candidate.siteConfig.theme },
          announcement: {
            ...defaults.siteConfig.announcement,
            ...candidate.siteConfig.announcement,
          },
          header: { ...defaults.siteConfig.header, ...candidate.siteConfig.header },
          footer: { ...defaults.siteConfig.footer, ...candidate.siteConfig.footer },
          homepage: {
            ...defaults.siteConfig.homepage,
            ...candidate.siteConfig.homepage,
          },
          locations: {
            ...defaults.siteConfig.locations,
            ...candidate.siteConfig.locations,
          },
          pages: { ...defaults.siteConfig.pages, ...candidate.siteConfig.pages },
          settings: {
            ...defaults.siteConfig.settings,
            ...candidate.siteConfig.settings,
          },
        }
      : defaults.siteConfig;

  const menuConfig =
    candidate.menuConfig && typeof candidate.menuConfig === "object"
      ? {
          categoriesByLocation:
            candidate.menuConfig.categoriesByLocation ??
            defaults.menuConfig.categoriesByLocation,
          categorySubtitles:
            candidate.menuConfig.categorySubtitles ??
            defaults.menuConfig.categorySubtitles,
          items: Array.isArray(candidate.menuConfig.items)
            ? candidate.menuConfig.items
            : defaults.menuConfig.items,
        }
      : defaults.menuConfig;

  const rawOps =
    candidate.ops && typeof candidate.ops === "object" ? candidate.ops : undefined;

  const ops: RuntimeOperationsStore = {
    orders: Array.isArray(rawOps?.orders) ? rawOps.orders : [],
    groupOrders: Array.isArray(rawOps?.groupOrders) ? rawOps.groupOrders : [],
    reservations: Array.isArray(rawOps?.reservations) ? rawOps.reservations : [],
    cateringInquiries: Array.isArray(rawOps?.cateringInquiries)
      ? rawOps.cateringInquiries
      : [],
    careerApplications: Array.isArray(rawOps?.careerApplications)
      ? rawOps.careerApplications
      : [],
    giftCards: Array.isArray(rawOps?.giftCards)
      ? rawOps.giftCards
      : clone(SEEDED_GIFT_CARDS),
    loyaltyAccounts: Array.isArray(rawOps?.loyaltyAccounts)
      ? rawOps.loyaltyAccounts
      : [],
  };

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    siteConfig,
    menuConfig,
    ops,
  };
}

const KV_READ_TIMEOUT_MS = 3000;
const KV_WRITE_TIMEOUT_MS = 4500;

function getKvConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();

  if (!url || !token) {
    return null;
  }

  return { url, token };
}

export function hasKvConfig(): boolean {
  return getKvConfig() !== null;
}

function isVercelRuntime(): boolean {
  return Boolean(process.env.VERCEL);
}

async function withStoreLock<T>(task: () => Promise<T>): Promise<T> {
  const previous = globalThis.__restaurantAppStoreLock ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  globalThis.__restaurantAppStoreLock = previous.then(() => current);

  await previous;
  try {
    return await task();
  } finally {
    release();
  }
}

async function readFromKv(): Promise<PersistedAppStore | null> {
  const kv = getKvConfig();
  if (!kv) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), KV_READ_TIMEOUT_MS);

  try {
    const response = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["GET", STORE_KEY]),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Upstash KV read failed with status ${response.status}`);
    }

    const data = (await response.json()) as { result?: string | null };
    if (!data.result) {
      return null;
    }

    const parsed = JSON.parse(data.result) as unknown;
    return normalizeStore(parsed);
  } finally {
    clearTimeout(timeout);
  }
}

async function writeToKv(store: PersistedAppStore): Promise<void> {
  const kv = getKvConfig();
  if (!kv) {
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), KV_WRITE_TIMEOUT_MS);

  try {
    const response = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", STORE_KEY, JSON.stringify(store)]),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Upstash KV write failed with status ${response.status}`);
    }
  } finally {
    clearTimeout(timeout);
  }
}

async function getLocalStorePath(): Promise<string> {
  const path = await import("node:path");
  return path.join(process.cwd(), "data", "runtime-store.json");
}

async function readFromLocalFs(): Promise<PersistedAppStore | null> {
  const fs = await import("node:fs/promises");
  const filePath = await getLocalStorePath();

  try {
    const content = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(content) as Partial<PersistedAppStore>;
    if (
      parsed.schemaVersion !== CURRENT_SCHEMA_VERSION ||
      !hasCompatibleLocations(parsed)
    ) {
      // Rewrite incompatible legacy store immediately with clean Shahi Darbar defaults
      const fresh = createInitialAppStore();
      await writeToLocalFs(fresh);
      return fresh;
    }
    return normalizeStore(parsed);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

async function writeToLocalFs(store: PersistedAppStore): Promise<void> {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const crypto = await import("node:crypto");

  const filePath = await getLocalStorePath();
  const dirPath = path.dirname(filePath);
  await fs.mkdir(dirPath, { recursive: true });

  const tempPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tempPath, filePath);
}

async function readStoreUnlocked(): Promise<PersistedAppStore> {
  if (hasKvConfig()) {
    try {
      const kvStore = await readFromKv();
      if (kvStore) {
        globalThis.__restaurantAppStore = clone(kvStore);
        return kvStore;
      }
      const seeded = globalThis.__restaurantAppStore
        ? clone(globalThis.__restaurantAppStore)
        : createInitialAppStore();
      try {
        await writeToKv(seeded);
      } catch (seedError) {
        console.warn(
          "Upstash/KV seed write failed; using in-memory store fallback:",
          seedError instanceof Error ? seedError.message : seedError
        );
      }
      globalThis.__restaurantAppStore = clone(seeded);
      return seeded;
    } catch (error) {
      console.warn(
        "Upstash/KV read failed; falling back to in-memory store:",
        error instanceof Error ? error.message : error
      );
      if (!globalThis.__restaurantAppStore) {
        globalThis.__restaurantAppStore = createInitialAppStore();
      }
      return clone(globalThis.__restaurantAppStore);
    }
  }

  if (!isVercelRuntime()) {
    const fsStore = await readFromLocalFs();
    if (fsStore) {
      return fsStore;
    }
    const seeded = createInitialAppStore();
    await writeToLocalFs(seeded);
    return seeded;
  }

  if (!globalThis.__restaurantAppStore) {
    globalThis.__restaurantAppStore = createInitialAppStore();
  }
  return clone(globalThis.__restaurantAppStore);
}

async function writeStoreUnlocked(next: PersistedAppStore): Promise<PersistedAppStore> {
  const normalized = normalizeStore({
    ...next,
    schemaVersion: CURRENT_SCHEMA_VERSION,
  });

  if (hasKvConfig()) {
    await writeToKv(normalized);
    return clone(normalized);
  }

  if (!isVercelRuntime()) {
    await writeToLocalFs(normalized);
    return clone(normalized);
  }

  globalThis.__restaurantAppStore = clone(normalized);
  return clone(normalized);
}

export async function getFullStore(): Promise<PersistedAppStore> {
  return withStoreLock(async () => readStoreUnlocked());
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const store = await getFullStore();
  return store.siteConfig;
}

export async function saveSiteConfig(next: SiteConfig): Promise<SiteConfig> {
  return withStoreLock(async () => {
    const store = await readStoreUnlocked();
    const updated = await writeStoreUnlocked({
      ...store,
      siteConfig: clone(next),
    });
    return updated.siteConfig;
  });
}

export async function resetSiteConfig(): Promise<SiteConfig> {
  return withStoreLock(async () => {
    const store = await readStoreUnlocked();
    const updated = await writeStoreUnlocked({
      ...store,
      siteConfig: clone(DEFAULT_SITE_CONFIG),
    });
    return updated.siteConfig;
  });
}

export async function getMenuConfig(): Promise<MenuConfig> {
  const store = await getFullStore();
  return store.menuConfig;
}

export async function saveMenuConfig(next: MenuConfig): Promise<MenuConfig> {
  return withStoreLock(async () => {
    const store = await readStoreUnlocked();
    const updated = await writeStoreUnlocked({
      ...store,
      menuConfig: clone(next),
    });
    return updated.menuConfig;
  });
}

export async function resetMenuConfig(): Promise<MenuConfig> {
  return withStoreLock(async () => {
    const store = await readStoreUnlocked();
    const updated = await writeStoreUnlocked({
      ...store,
      menuConfig: clone(DEFAULT_MENU_CONFIG),
    });
    return updated.menuConfig;
  });
}

export async function getOpsStore(): Promise<RuntimeOperationsStore> {
  const store = await getFullStore();
  return store.ops;
}

function isOpsStoreObject(value: unknown): value is RuntimeOperationsStore {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<RuntimeOperationsStore>;
  return (
    Array.isArray(candidate.orders) &&
    Array.isArray(candidate.groupOrders) &&
    Array.isArray(candidate.reservations) &&
    Array.isArray(candidate.cateringInquiries) &&
    Array.isArray(candidate.careerApplications) &&
    Array.isArray(candidate.giftCards) &&
    Array.isArray(candidate.loyaltyAccounts)
  );
}

export async function mutateOpsStore<T>(
  fn: (ops: RuntimeOperationsStore) => T | Promise<T>
): Promise<T> {
  return withStoreLock(async () => {
    const store = await readStoreUnlocked();
    const draftOps = clone(store.ops);
    const result = await fn(draftOps);
    const nextOps = isOpsStoreObject(result) ? result : draftOps;

    await writeStoreUnlocked({
      ...store,
      ops: nextOps,
    });

    return result;
  });
}

export async function replaceBackupStore(
  backup: Partial<PersistedAppStore>
): Promise<PersistedAppStore> {
  return withStoreLock(async () => {
    const current = await readStoreUnlocked();
    const merged = normalizeStore({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      siteConfig: backup.siteConfig ?? current.siteConfig,
      menuConfig: backup.menuConfig ?? current.menuConfig,
      ops: backup.ops ?? current.ops,
    });
    return writeStoreUnlocked(merged);
  });
}
