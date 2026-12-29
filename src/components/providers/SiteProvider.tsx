"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { STORE_RUNTIME_KEYS, TEMPLATE_CONFIG } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import type { CartState, SiteConfig, ThemeConfig } from "@/types/site";

export interface SiteUser {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  pointsBalance: number;
  role?: "customer" | "admin";
}

export interface SiteContextValue {
  config: SiteConfig;
  setConfig: React.Dispatch<React.SetStateAction<SiteConfig>>;
  refreshConfig: () => Promise<void>;
  cart: CartState;
  setCart: React.Dispatch<React.SetStateAction<CartState>>;
  refreshCart: () => Promise<void>;
  user: SiteUser | null;
  setUser: React.Dispatch<React.SetStateAction<SiteUser | null>>;
  refreshUser: () => Promise<void>;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

const DEFAULT_CART: CartState = {
  locationSlug: TEMPLATE_CONFIG.regional.defaultLocationSlug,
  fulfillment: "pickup",
  scheduledFor: null,
  items: [],
  tipPercent: 10,
};

const CART_STORAGE_KEY = STORE_RUNTIME_KEYS.cartLocalStorageKey;

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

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

function applyThemeToRoot(theme: ThemeConfig): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const colorMap: Array<[string, string, boolean]> = [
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

  for (const [varName, value, withRgb] of colorMap) {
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

export function SiteProvider({
  initialConfig = DEFAULT_SITE_CONFIG,
  children,
}: {
  initialConfig?: SiteConfig;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [cart, setCart] = useState<CartState>(DEFAULT_CART);
  const [user, setUser] = useState<SiteUser | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  // Sync if server prop updates
  useEffect(() => {
    setConfig(initialConfig);
  }, [initialConfig]);

  // Dynamically inject :root CSS custom properties from config.theme
  useEffect(() => {
    applyThemeToRoot(config.theme);
  }, [config.theme]);

  // Reset dismissal when announcement text or enabled flag changes
  useEffect(() => {
    setAnnouncementDismissed(false);
  }, [config.announcement.enabled, config.announcement.text]);

  const showAnnouncement = Boolean(
    config.announcement.enabled && config.announcement.text && !announcementDismissed
  );

  // Coordinate announcement banner height with fixed navbar via CSS var
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.style.setProperty(
      "--announcement-height",
      showAnnouncement ? "40px" : "0px"
    );
  }, [showAnnouncement]);

  const refreshConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/config", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { config?: SiteConfig } | SiteConfig;
        const nextConfig =
          data && typeof data === "object" && "config" in data && data.config
            ? data.config
            : (data as SiteConfig);
        if (nextConfig && nextConfig.brand && nextConfig.theme) {
          setConfig(nextConfig);
        }
      }
    } catch {
      // Ignore unavailable endpoint and keep existing state
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { cart?: CartState } | CartState;
        const nextCart =
          data && typeof data === "object" && "cart" in data && data.cart
            ? data.cart
            : (data as CartState);
        if (nextCart && Array.isArray(nextCart.items)) {
          setCart(nextCart);
          return;
        }
      }
    } catch {
      // Fall back to localStorage below
    }

    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CartState;
          if (parsed && Array.isArray(parsed.items)) {
            setCart(parsed);
          }
        }
      } catch {
        // Ignore malformed local cart
      }
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          authenticated?: boolean;
          account?: SiteUser | null;
          user?: SiteUser | null;
        };
        if (data.authenticated === false) {
          setUser(null);
          return;
        }
        setUser(data.account ?? data.user ?? null);
        return;
      }
      if (res.status === 401) {
        setUser(null);
      }
    } catch {
      // Keep existing state when offline
    }
  }, []);

  // Hydrate cart and user on initial mount
  useEffect(() => {
    void refreshCart();
    void refreshUser();
  }, [refreshCart, refreshUser]);

  // Persist cart locally for resilient client continuity
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Listen for live admin config update events (same tab + cross-tab BroadcastChannel)
  useEffect(() => {
    const onConfigUpdated = () => {
      void refreshConfig();
      router.refresh();
    };
    window.addEventListener(STORE_RUNTIME_KEYS.configUpdatedEvent, onConfigUpdated);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(STORE_RUNTIME_KEYS.configBroadcastChannel);
      channel.onmessage = () => {
        void refreshConfig();
        router.refresh();
      };
    } catch {
      // BroadcastChannel unsupported
    }

    return () => {
      window.removeEventListener(STORE_RUNTIME_KEYS.configUpdatedEvent, onConfigUpdated);
      channel?.close();
    };
  }, [refreshConfig, router]);

  // Global keyboard shortcut Ctrl+Shift+A / Cmd+Shift+A -> /admin
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "a"
      ) {
        event.preventDefault();
        router.push("/admin");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  const value = useMemo<SiteContextValue>(
    () => ({
      config,
      setConfig,
      refreshConfig,
      cart,
      setCart,
      refreshCart,
      user,
      setUser,
      refreshUser,
      isCartOpen,
      setCartOpen,
      isMobileMenuOpen,
      setMobileMenuOpen,
    }),
    [
      config,
      refreshConfig,
      cart,
      refreshCart,
      user,
      refreshUser,
      isCartOpen,
      isMobileMenuOpen,
    ]
  );

  return (
    <SiteContext.Provider value={value}>
      {showAnnouncement && (
        <div
          role="region"
          aria-label="Site announcement"
          className="sticky top-0 z-[60] flex h-10 w-full items-center justify-center bg-mercury-ui-brand-primary px-10 text-xs sm:text-sm font-medium text-mercury-ui-brand-accessible-over-primary"
        >
          <div className="flex items-center justify-center gap-2 truncate">
            <span className="truncate">{config.announcement.text}</span>
            {config.announcement.ctaLabel && config.announcement.ctaHref && (
              <Link
                href={config.announcement.ctaHref}
                className="shrink-0 underline underline-offset-2 font-semibold hover:opacity-80"
              >
                {config.announcement.ctaLabel}
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-black/10 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {children}
    </SiteContext.Provider>
  );
}

export function useOptionalSite(): SiteContextValue | null {
  return useContext(SiteContext) ?? null;
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error("useSite must be used within a SiteProvider");
  }
  return ctx;
}
