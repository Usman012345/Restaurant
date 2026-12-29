"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  ExternalLink,
  FileText,
  Home,
  Loader2,
  LogOut,
  MapPin,
  Palette,
  Save,
  Settings2,
  UtensilsCrossed,
  X,
  XCircle,
} from "lucide-react";
import type { MenuConfig, SiteConfig } from "@/types/site";
import {
  applyThemeCssVariables,
  broadcastConfigUpdate,
  createFallbackMenuConfig,
  createFallbackSiteConfig,
  type EnvStatus,
  fetchAdminConfig,
  logoutAdmin,
  saveAdminSiteConfig,
} from "./adminApi";
import { ThemeBrandTab } from "./ThemeBrandTab";
import { HomepageTab } from "./HomepageTab";
import { MenuManagerTab } from "./MenuManagerTab";
import { LocationsHoursTab } from "./LocationsHoursTab";
import { PagesPdfsTab } from "./PagesPdfsTab";
import { OperationsTab } from "./OperationsTab";
import { SystemToolsTab } from "./SystemToolsTab";

type TabId =
  | "theme"
  | "homepage"
  | "menu"
  | "locations"
  | "pages"
  | "operations"
  | "system";

interface ToastItem {
  id: string;
  type: "success" | "error";
  message: string;
}

interface AdminDashboardProps {
  onSignedOut: () => void;
  refreshSiteConfig?: () => Promise<void> | void;
}

const TABS: {
  id: TabId;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "theme",
    label: "Theme & Brand",
    subtitle: "Palette, logos, banner",
    icon: <Palette className="h-4 w-4" />,
  },
  {
    id: "homepage",
    label: "Homepage",
    subtitle: "18 sections, reviews, FAQ",
    icon: <Home className="h-4 w-4" />,
  },
  {
    id: "menu",
    label: "Menu Manager",
    subtitle: "Dishes, prices, modifiers",
    icon: <UtensilsCrossed className="h-4 w-4" />,
  },
  {
    id: "locations",
    label: "Locations & Hours",
    subtitle: "Branches, hours, tax & delivery",
    icon: <MapPin className="h-4 w-4" />,
  },
  {
    id: "pages",
    label: "Pages & PDFs",
    subtitle: "Story, catering, PDFs",
    icon: <FileText className="h-4 w-4" />,
  },
  {
    id: "operations",
    label: "Operations",
    subtitle: "Orders, bookings, gifts",
    icon: <Activity className="h-4 w-4" />,
  },
  {
    id: "system",
    label: "System & Tools",
    subtitle: "Export, import, reset",
    icon: <Settings2 className="h-4 w-4" />,
  },
];

export function AdminDashboard({
  onSignedOut,
  refreshSiteConfig,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("theme");
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(
    createFallbackSiteConfig()
  );
  const [menuConfig, setMenuConfig] = useState<MenuConfig>(
    createFallbackMenuConfig()
  );
  const [envStatus, setEnvStatus] = useState<EnvStatus>({
    adminKeyConfigured: true,
    sessionSecretConfigured: true,
    kvConfigured: false,
    stripeConfigured: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((type: "success" | "error", message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const bundle = await fetchAdminConfig();
      setSiteConfig(bundle.siteConfig);
      setMenuConfig(bundle.menuConfig);
      setEnvStatus(bundle.envStatus);
      applyThemeCssVariables(bundle.siteConfig);
      setDirty(false);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to load admin configuration."
      );
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const handleSiteConfigChange = useCallback((next: SiteConfig) => {
    setSiteConfig(next);
    setDirty(true);
    applyThemeCssVariables(next);
  }, []);

  const handleSaveChanges = useCallback(
    async (explicitSite?: SiteConfig) => {
      const targetSite = explicitSite ?? siteConfig;
      setSaving(true);
      try {
        const updated = await saveAdminSiteConfig(targetSite, menuConfig);
        if (updated) {
          setSiteConfig(updated.siteConfig);
          setMenuConfig(updated.menuConfig);
          setEnvStatus(updated.envStatus);
        }
        broadcastConfigUpdate(targetSite, menuConfig);
        if (refreshSiteConfig) {
          await refreshSiteConfig();
        }
        router.refresh();
        setDirty(false);
        notify("success", "All configuration changes saved & published live.");
      } catch (err) {
        notify(
          "error",
          err instanceof Error ? err.message : "Failed to save configuration."
        );
      } finally {
        setSaving(false);
      }
    },
    [siteConfig, menuConfig, refreshSiteConfig, router, notify]
  );

  async function handleSignOut() {
    try {
      await logoutAdmin();
    } finally {
      onSignedOut();
    }
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white">
      {/* Sticky Top Control Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0D0D0D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                    siteConfig.settings.onlineOrderingPaused
                      ? "bg-[#FF4750]"
                      : "bg-[#39C769]"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    siteConfig.settings.onlineOrderingPaused
                      ? "bg-[#FF4750]"
                      : "bg-[#39C769]"
                  }`}
                />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#AAAAAA]">
                {siteConfig.settings.onlineOrderingPaused ? "Paused" : "Live"}
              </span>
            </div>
            <div className="h-4 w-px bg-white/15" />
            <div>
              <h1 className="font-display text-lg tracking-wide text-white sm:text-xl">
                {siteConfig.brand.name} Control Center
              </h1>
            </div>
            {dirty ? (
              <span className="rounded-full border border-[#FFA166]/40 bg-[#FFA166]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#FFA166]">
                Unsaved edits
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/15 bg-[#1A1A1A] px-3.5 py-2 text-xs font-medium text-[#D6D6D6] transition-colors hover:border-[#D49653]/60 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D49653]" />
              View Live Site
            </Link>

            <button
              type="button"
              onClick={() => void handleSaveChanges()}
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#D49653] px-4 py-2 text-xs font-semibold text-[#1A1A1A] transition-colors hover:bg-[#EDA85C] active:bg-[#BA8449] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/15 bg-[#1A1A1A] px-3 py-2 text-xs font-medium text-[#D6D6D6] transition-colors hover:border-[#FF4750]/50 hover:text-[#FF4750]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Horizontal Tab Bar */}
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-2 lg:hidden">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-[#D49653] text-[#1A1A1A]"
                  : "bg-[#1A1A1A] text-[#D6D6D6]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Grid */}
      <div className="mx-auto flex max-w-[1440px] gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 space-y-1.5 rounded-2xl border border-white/10 bg-[#1A1A1A] p-3">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-[#D49653] text-[#1A1A1A]"
                      : "text-[#D6D6D6] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span
                    className={active ? "text-[#1A1A1A]" : "text-[#D49653]"}
                  >
                    {tab.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {tab.label}
                    </div>
                    <div
                      className={`truncate text-[11px] ${
                        active ? "text-[#1A1A1A]/75" : "text-[#AAAAAA]"
                      }`}
                    >
                      {tab.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Tab Workspace */}
        <main className="min-w-0 flex-1 pb-16">
          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#1A1A1A] py-24">
              <Loader2 className="h-8 w-8 animate-spin text-[#D49653]" />
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#AAAAAA]">
                Loading Control Center...
              </p>
            </div>
          ) : (
            <>
              {activeTab === "theme" ? (
                <ThemeBrandTab
                  config={siteConfig}
                  onChange={handleSiteConfigChange}
                  onSaveNow={handleSaveChanges}
                  saving={saving}
                />
              ) : null}

              {activeTab === "homepage" ? (
                <HomepageTab
                  config={siteConfig}
                  menuItems={menuConfig.items}
                  onChange={handleSiteConfigChange}
                />
              ) : null}

              {activeTab === "menu" ? (
                <MenuManagerTab
                  menuConfig={menuConfig}
                  locations={siteConfig.locations}
                  onMenuChange={(next) => {
                    setMenuConfig(next);
                    broadcastConfigUpdate(siteConfig, next);
                    if (refreshSiteConfig) {
                      void refreshSiteConfig();
                    }
                    router.refresh();
                  }}
                  onNotify={notify}
                />
              ) : null}

              {activeTab === "locations" ? (
                <LocationsHoursTab
                  config={siteConfig}
                  onChange={handleSiteConfigChange}
                />
              ) : null}

              {activeTab === "pages" ? (
                <PagesPdfsTab
                  config={siteConfig}
                  onChange={handleSiteConfigChange}
                />
              ) : null}

              {activeTab === "operations" ? (
                <OperationsTab
                  brandName={siteConfig.brand.name}
                  giftCardThemes={siteConfig.pages.giftCards.themes}
                  onNotify={notify}
                />
              ) : null}

              {activeTab === "system" ? (
                <SystemToolsTab
                  siteConfig={siteConfig}
                  menuConfig={menuConfig}
                  envStatus={envStatus}
                  onConfigReplaced={(nextSite, nextMenu) => {
                    setSiteConfig(nextSite);
                    setMenuConfig(nextMenu);
                    setDirty(false);
                    broadcastConfigUpdate(nextSite, nextMenu);
                    if (refreshSiteConfig) {
                      void refreshSiteConfig();
                    }
                    router.refresh();
                  }}
                  onNotify={notify}
                />
              ) : null}
            </>
          )}
        </main>
      </div>

      {/* Toast Stack */}
      {toasts.length > 0 ? (
        <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-md ${
                toast.type === "success"
                  ? "border-[#39C769]/40 bg-[#1A1A1A]/95 text-[#39C769]"
                  : "border-[#FF4750]/40 bg-[#1A1A1A]/95 text-[#FF4750]"
              }`}
            >
              <div className="flex items-start gap-2.5 text-xs font-medium">
                {toast.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span className="text-white">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                }
                className="text-[#AAAAAA] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
