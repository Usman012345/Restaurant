"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  FileJson,
  RotateCcw,
  Server,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";
import type { MenuConfig, SiteConfig } from "@/types/site";
import {
  type EnvStatus,
  fetchFullBackup,
  importBackupStore,
  resetAllConfigToDefaults,
  validateImportedConfigJson,
} from "./adminApi";
import {
  ConfirmModal,
  DangerButton,
  GhostButton,
  GoldButton,
  SectionCard,
  TextArea,
} from "./AdminUi";

interface SystemToolsTabProps {
  siteConfig: SiteConfig;
  menuConfig: MenuConfig;
  envStatus: EnvStatus;
  onConfigReplaced: (site: SiteConfig, menu: MenuConfig) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

export function SystemToolsTab({
  siteConfig,
  menuConfig,
  envStatus,
  onConfigReplaced,
  onNotify,
}: SystemToolsTabProps) {
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const validation = importText.trim()
    ? validateImportedConfigJson(importText)
    : null;

  async function handleExportJson() {
    try {
      const backup = await fetchFullBackup();
      const bundle = {
        exportedAt: new Date().toISOString(),
        siteConfig: backup.siteConfig,
        menuConfig: backup.menuConfig,
        ...(backup.ops ? { ops: backup.ops } : {}),
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "site-config.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      onNotify("success", "Downloaded full site-config.json backup.");
    } catch {
      const bundle = {
        exportedAt: new Date().toISOString(),
        siteConfig,
        menuConfig,
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "site-config.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      onNotify("success", "Downloaded site-config.json.");
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImportText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  async function handleApplyImport() {
    const result = validateImportedConfigJson(importText);
    if (!result.valid || !result.siteConfig) {
      onNotify("error", result.error ?? "Invalid configuration JSON.");
      return;
    }

    setImporting(true);
    try {
      const restored = await importBackupStore({
        siteConfig: result.siteConfig,
        ...(result.menuConfig ? { menuConfig: result.menuConfig } : {}),
        ...(result.ops ? { ops: result.ops } : {}),
      });
      onConfigReplaced(restored.siteConfig, restored.menuConfig);
      setImportText("");
      onNotify("success", "Imported and applied configuration successfully.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to import configuration."
      );
    } finally {
      setImporting(false);
    }
  }

  async function handleResetDefaults() {
    setResetOpen(false);
    setResetting(true);
    try {
      const bundle = await resetAllConfigToDefaults();
      onConfigReplaced(bundle.siteConfig, bundle.menuConfig);
      onNotify("success", "Configuration restored to default template baseline.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to reset configuration."
      );
    } finally {
      setResetting(false);
    }
  }

  const envItems: {
    key: keyof EnvStatus;
    label: string;
    detail: string;
  }[] = [
    {
      key: "adminKeyConfigured",
      label: "Admin Key Configured",
      detail: "Controls access to /admin authentication (ADMIN_KEY).",
    },
    {
      key: "sessionSecretConfigured",
      label: "Session Secret Configured",
      detail: "Signs httpOnly HMAC session cookies.",
    },
    {
      key: "kvConfigured",
      label: "Vercel KV / Upstash Configured",
      detail: "Persists live edits, menu updates, and operational records.",
    },
    {
      key: "stripeConfigured",
      label: "Stripe Payments Configured",
      detail: "Enables live card checkout and digital gift card charges.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Export & Backup */}
      <SectionCard
        title="Export Configuration Backup"
        description="Download your complete SiteConfig and MenuConfig snapshot as site-config.json."
      >
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D49653]/15 text-[#D49653]">
              <FileJson className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">site-config.json</div>
              <div className="text-xs text-[#AAAAAA]">
                Includes brand, theme, homepage sections, locations, pages, settings, and{" "}
                {menuConfig.items.length} menu items.
              </div>
            </div>
          </div>
          <GoldButton onClick={() => void handleExportJson()}>
            <Download className="h-4 w-4" />
            Export site-config.json
          </GoldButton>
        </div>
      </SectionCard>

      {/* Import JSON */}
      <SectionCard
        title="Import Configuration JSON"
        description="Upload a previously exported .json file or paste JSON below. Schema validation runs before saving."
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-white/15 bg-[#0D0D0D] px-4 py-2 text-xs font-semibold text-[#D6D6D6] transition-colors hover:border-[#D49653]/60 hover:text-white">
              <Upload className="h-3.5 w-3.5 text-[#D49653]" />
              Choose JSON File
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {importText ? (
              <GhostButton onClick={() => setImportText("")}>Clear</GhostButton>
            ) : null}
          </div>

          <TextArea
            rows={8}
            value={importText}
            onChange={setImportText}
            placeholder='Paste exported { "siteConfig": ..., "menuConfig": ... } or SiteConfig JSON here...'
            className="font-mono text-xs"
          />

          {validation ? (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                validation.valid
                  ? "border-[#39C769]/40 bg-[#39C769]/10 text-[#39C769]"
                  : "border-[#FF4750]/40 bg-[#FF4750]/10 text-[#FF4750]"
              }`}
            >
              {validation.valid ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Valid JSON detected for{" "}
                    <strong>{validation.siteConfig?.brand.name}</strong>
                    {validation.menuConfig
                      ? ` + ${validation.menuConfig.items.length} menu dishes`
                      : ""}
                    .
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>{validation.error}</span>
                </>
              )}
            </div>
          ) : null}

          <div className="flex justify-end">
            <GoldButton
              disabled={!validation?.valid || importing}
              onClick={() => void handleApplyImport()}
            >
              <Upload className="h-4 w-4" />
              {importing ? "Importing..." : "Validate & Apply JSON"}
            </GoldButton>
          </div>
        </div>
      </SectionCard>

      {/* Environment & Vercel Status Panel */}
      <SectionCard
        title="Environment & Vercel Status Panel"
        description="Read-only boolean health checks reported by the server. Secret values are never transmitted or exposed."
        actions={
          <span className="inline-flex items-center gap-1.5 text-xs text-[#AAAAAA]">
            <ShieldCheck className="h-4 w-4 text-[#D49653]" />
            Zero-Secret Diagnostics
          </span>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          {envItems.map(({ key, label, detail }) => {
            const ok = envStatus[key];
            return (
              <div
                key={key}
                className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="flex items-start gap-3">
                  <Server className="mt-0.5 h-4 w-4 shrink-0 text-[#D49653]" />
                  <div>
                    <div className="text-sm font-medium text-white">{label}</div>
                    <div className="mt-0.5 text-xs text-[#AAAAAA]">{detail}</div>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    ok
                      ? "bg-[#39C769]/15 text-[#39C769]"
                      : "bg-[#FFA166]/15 text-[#FFA166]"
                  }`}
                >
                  {ok ? "true" : "false"}
                </span>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Reset to Default Template Baseline */}
      <SectionCard
        title="Factory Reset"
        description="Restore all site branding, homepage copy, locations, pages, and menu items back to the default restaurant template baseline."
      >
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#FF4750]/35 bg-[#FF4750]/10 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-semibold text-white">
              Reset to Default Template Baseline
            </div>
            <div className="mt-0.5 text-xs text-[#D6D6D6]">
              Calls <code className="text-white">POST /api/admin/reset</code> and
              overwrites active configuration edits.
            </div>
          </div>
          <DangerButton
            onClick={() => setResetOpen(true)}
            disabled={resetting}
          >
            <RotateCcw className="h-4 w-4" />
            {resetting ? "Resetting..." : "Reset to Defaults"}
          </DangerButton>
        </div>
      </SectionCard>

      <ConfirmModal
        open={resetOpen}
        title="Reset All Configuration?"
        message="This will overwrite all custom brand, homepage, menu, location, and page edits with the default restaurant template baseline. Export a backup first if needed."
        confirmLabel="Confirm Reset"
        requireKeyword="RESET"
        onCancel={() => setResetOpen(false)}
        onConfirm={() => void handleResetDefaults()}
      />
    </div>
  );
}
