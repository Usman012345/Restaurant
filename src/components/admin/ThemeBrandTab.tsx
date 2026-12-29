"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Palette, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import type { FooterLink, NavLink, SiteConfig, ThemeConfig } from "@/types/site";
import { generateId } from "./adminApi";
import {
  DangerButton,
  FieldLabel,
  GoldButton,
  ImagePreviewField,
  SectionCard,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "./AdminUi";

interface ThemeBrandTabProps {
  config: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onSaveNow: (next?: SiteConfig) => Promise<void>;
  saving: boolean;
}

const PRIMARY_COLOR_FIELDS: {
  key: keyof ThemeConfig;
  label: string;
  hint: string;
}[] = [
  { key: "brandPrimary", label: "Brand Primary (Gold)", hint: "Primary CTAs & accents" },
  { key: "brandLight", label: "Brand Light", hint: "Hover states & highlights" },
  { key: "brandDark", label: "Brand Dark", hint: "Pressed states & borders" },
  { key: "bgPrimary", label: "Background Primary", hint: "Main page canvas" },
  { key: "bgTertiary", label: "Background Tertiary", hint: "Cards & elevated panels" },
  { key: "bgSecondary", label: "Background Secondary", hint: "Dividers & muted surfaces" },
  { key: "textPrimary", label: "Text Primary", hint: "Headings & body copy" },
  { key: "textSecondary", label: "Text Secondary", hint: "Subtitles & descriptions" },
];

const ADVANCED_COLOR_FIELDS: { key: keyof ThemeConfig; label: string }[] = [
  { key: "brandAccessibleOverPrimary", label: "Text Over Brand Gold" },
  { key: "bgOverlay", label: "Overlay Surface" },
  { key: "bgBlurDark", label: "Glass / Blur Surface" },
  { key: "textPlaceholder", label: "Placeholder Text" },
  { key: "borderInput", label: "Input Border" },
  { key: "borderInputFocused", label: "Input Focus Border" },
  { key: "successColor", label: "Success Color" },
  { key: "warningColor", label: "Warning Color" },
  { key: "dangerColor", label: "Danger Color" },
  { key: "infoColor", label: "Info Color" },
];

function normalizeHexForPicker(hex: string): string {
  const cleaned = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) return cleaned;
  if (/^#[0-9a-fA-F]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return "#D49653";
}

export function ThemeBrandTab({
  config,
  onChange,
  onSaveNow,
  saving,
}: ThemeBrandTabProps) {
  const [showAdvancedColors, setShowAdvancedColors] = useState(false);

  const updateBrand = <K extends keyof SiteConfig["brand"]>(
    key: K,
    value: SiteConfig["brand"][K]
  ) => {
    onChange({
      ...config,
      brand: {
        ...config.brand,
        [key]: value,
      },
    });
  };

  const updateTheme = (key: keyof ThemeConfig, value: string) => {
    onChange({
      ...config,
      theme: {
        ...config.theme,
        [key]: value,
      },
    });
  };

  const updateHeroMedia = (
    key: "videoWebmUrl" | "videoMp4Url" | "posterUrl",
    value: string
  ) => {
    onChange({
      ...config,
      homepage: {
        ...config.homepage,
        hero: {
          ...config.homepage.hero,
          [key]: value,
        },
      },
    });
  };

  const updateAnnouncement = <K extends keyof SiteConfig["announcement"]>(
    key: K,
    value: SiteConfig["announcement"][K]
  ) => {
    onChange({
      ...config,
      announcement: {
        ...config.announcement,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D49653]/25 bg-gradient-to-r from-[#1A1A1A] to-[#141414] p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl text-white">Theme & Brand Identity</h2>
          <p className="mt-1 text-sm text-[#AAAAAA]">
            Changes saved here update <code className="text-[#D49653]">PUT /api/admin/config</code>{" "}
            and refresh live theme tokens immediately.
          </p>
        </div>
        <GoldButton onClick={() => void onSaveNow(config)} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Apply & Save Brand"}
        </GoldButton>
      </div>

      {/* Brand & SEO */}
      <SectionCard
        title="Brand Identity & SEO Metadata"
        description="Controls browser tab title, meta description, brand mark, and logo assets."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Brand Name">
            <TextInput
              value={config.brand.name}
              onChange={(v) => updateBrand("name", v)}
              placeholder="Shahi Darbar"
            />
          </FieldLabel>
          <FieldLabel label="Established Year">
            <TextInput
              type="number"
              value={config.brand.establishedYear}
              onChange={(v) =>
                updateBrand("establishedYear", Number.parseInt(v, 10) || 1998)
              }
            />
          </FieldLabel>
          <div className="md:col-span-2">
            <FieldLabel label="Site Title (SEO)">
              <TextInput
                value={config.brand.seoTitle}
                onChange={(v) => updateBrand("seoTitle", v)}
                placeholder="Shahi Darbar | Authentic Lahori Mughlai & Karahi"
              />
            </FieldLabel>
          </div>
          <div className="md:col-span-2">
            <FieldLabel label="Meta Description">
              <TextArea
                rows={3}
                value={config.brand.seoDescription}
                onChange={(v) => updateBrand("seoDescription", v)}
                placeholder="Meta description for search engines..."
              />
            </FieldLabel>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <ImagePreviewField
            label="White Logo URL"
            value={config.brand.whiteLogoUrl}
            onChange={(v) => updateBrand("whiteLogoUrl", v)}
            previewBg="dark"
          />
          <ImagePreviewField
            label="Gold Logo URL"
            value={config.brand.goldLogoUrl}
            onChange={(v) => updateBrand("goldLogoUrl", v)}
            previewBg="dark"
          />
          <ImagePreviewField
            label="Favicon URL"
            value={config.brand.faviconUrl}
            onChange={(v) => updateBrand("faviconUrl", v)}
            previewBg="dark"
          />
        </div>
      </SectionCard>

      {/* Color Palette */}
      <SectionCard
        title="Mercury UI Color Palette"
        description="Live palette tokens powering backgrounds, gold accents, and typography."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D49653]/30 bg-[#D49653]/10 px-3 py-1 text-xs text-[#D49653]">
            <Palette className="h-3.5 w-3.5" />8 Core Tokens
          </span>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRIMARY_COLOR_FIELDS.map(({ key, label, hint }) => {
            const val = config.theme[key];
            return (
              <div
                key={key}
                className="rounded-xl border border-white/10 bg-[#0D0D0D] p-3.5"
              >
                <div className="text-xs font-medium text-white">{label}</div>
                <div className="mt-0.5 text-[11px] text-[#AAAAAA]">{hint}</div>
                <div className="mt-3 flex items-center gap-2.5">
                  <input
                    type="color"
                    aria-label={`${label} color picker`}
                    value={normalizeHexForPicker(val)}
                    onChange={(e) => updateTheme(key, e.target.value.toUpperCase())}
                    className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-white/15 bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    aria-label={`${label} hex value`}
                    value={val}
                    onChange={(e) => updateTheme(key, e.target.value)}
                    placeholder="#D49653"
                    className="w-full rounded-lg border border-white/15 bg-[#1A1A1A] px-2.5 py-1.5 font-mono text-xs uppercase text-white focus:border-[#D49653] focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowAdvancedColors((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#D49653] hover:text-[#EDA85C]"
          >
            {showAdvancedColors ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
            {showAdvancedColors ? "Hide" : "Show"} Advanced Surface & Semantic Colors
          </button>

          {showAdvancedColors ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {ADVANCED_COLOR_FIELDS.map(({ key, label }) => {
                const val = config.theme[key];
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-white/10 bg-[#0D0D0D] p-3"
                  >
                    <div className="text-xs font-medium text-[#D6D6D6]">{label}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="color"
                        value={normalizeHexForPicker(val)}
                        onChange={(e) => updateTheme(key, e.target.value.toUpperCase())}
                        className="h-7 w-9 shrink-0 cursor-pointer rounded border border-white/15 bg-transparent p-0.5"
                      />
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => updateTheme(key, e.target.value)}
                        className="w-full rounded border border-white/15 bg-[#1A1A1A] px-2 py-1 font-mono text-xs text-white focus:border-[#D49653] focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </SectionCard>

      {/* Hero Video & Poster Media */}
      <SectionCard
        title="Hero Video & Poster Media"
        description="Ambient looping video sources and fallback poster displayed above the fold."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <FieldLabel label="Hero Video WebM URL">
            <TextInput
              type="url"
              value={config.homepage.hero.videoWebmUrl}
              onChange={(v) => updateHeroMedia("videoWebmUrl", v)}
              placeholder="https://.../hero.webm"
            />
          </FieldLabel>
          <FieldLabel label="Hero Video MP4 URL">
            <TextInput
              type="url"
              value={config.homepage.hero.videoMp4Url}
              onChange={(v) => updateHeroMedia("videoMp4Url", v)}
              placeholder="https://.../hero.mp4"
            />
          </FieldLabel>
          <ImagePreviewField
            label="Hero Poster Image URL"
            value={config.homepage.hero.posterUrl}
            onChange={(v) => updateHeroMedia("posterUrl", v)}
          />
        </div>
      </SectionCard>

      {/* Global Announcement Banner */}
      <SectionCard
        title="Global Announcement Banner"
        description="Top-of-site promotional or operational ribbon shown across marketing and ordering pages."
        actions={
          <span className="inline-flex items-center gap-1.5 text-xs text-[#D6D6D6]">
            <Sparkles className="h-3.5 w-3.5 text-[#D49653]" />
            {config.announcement.enabled ? "Active" : "Hidden"}
          </span>
        }
      >
        <div className="space-y-4">
          <ToggleSwitch
            checked={config.announcement.enabled}
            onChange={(checked) => updateAnnouncement("enabled", checked)}
            label="Enable Global Announcement Banner"
            description="Displays a dismissible announcement bar at the very top of the site."
          />

          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-3">
              <FieldLabel label="Announcement Text">
                <TextInput
                  value={config.announcement.text}
                  onChange={(v) => updateAnnouncement("text", v)}
                  placeholder="Eid & festive catering slots are now open for Gulberg & DHA Lahore!"
                />
              </FieldLabel>
            </div>
            <FieldLabel label="Link Label" hint="Optional CTA text">
              <TextInput
                value={config.announcement.ctaLabel ?? ""}
                onChange={(v) => updateAnnouncement("ctaLabel", v)}
                placeholder="Book Catering"
              />
            </FieldLabel>
            <div className="md:col-span-2">
              <FieldLabel label="Link Href" hint="Internal path or URL">
                <TextInput
                  value={config.announcement.ctaHref ?? ""}
                  onChange={(v) => updateAnnouncement("ctaHref", v)}
                  placeholder="/page/catering"
                />
              </FieldLabel>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Header Navigation & CTAs */}
      <SectionCard
        title="Header Navigation & CTA Links"
        description="Edit navbar links, Sign In button, and primary Order Online CTA."
        actions={
          <GoldButton
            onClick={() =>
              onChange({
                ...config,
                header: {
                  ...config.header,
                  navLinks: [
                    ...config.header.navLinks,
                    { id: generateId("nav"), label: "New Link", href: "/" },
                  ],
                },
              })
            }
          >
            <Plus className="h-4 w-4" />
            Add Nav Link
          </GoldButton>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Sign In Label">
            <TextInput
              value={config.header.signInLabel}
              onChange={(v) =>
                onChange({
                  ...config,
                  header: { ...config.header, signInLabel: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Sign In Href">
            <TextInput
              value={config.header.signInHref}
              onChange={(v) =>
                onChange({
                  ...config,
                  header: { ...config.header, signInHref: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Order CTA Label">
            <TextInput
              value={config.header.orderCtaLabel}
              onChange={(v) =>
                onChange({
                  ...config,
                  header: { ...config.header, orderCtaLabel: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Order CTA Href">
            <TextInput
              value={config.header.orderCtaHref}
              onChange={(v) =>
                onChange({
                  ...config,
                  header: { ...config.header, orderCtaHref: v },
                })
              }
            />
          </FieldLabel>
        </div>

        <div className="mt-5 space-y-3">
          {config.header.navLinks.map((link: NavLink, idx: number) => (
            <div
              key={link.id}
              className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
            >
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-4">
                  <FieldLabel label="Label">
                    <TextInput
                      value={link.label}
                      onChange={(v) => {
                        const arr = [...config.header.navLinks];
                        arr[idx] = { ...link, label: v };
                        onChange({
                          ...config,
                          header: { ...config.header, navLinks: arr },
                        });
                      }}
                    />
                  </FieldLabel>
                </div>
                <div className="md:col-span-6">
                  <FieldLabel label="Href">
                    <TextInput
                      value={link.href}
                      onChange={(v) => {
                        const arr = [...config.header.navLinks];
                        arr[idx] = { ...link, href: v };
                        onChange({
                          ...config,
                          header: { ...config.header, navLinks: arr },
                        });
                      }}
                    />
                  </FieldLabel>
                </div>
                <div className="flex items-end md:col-span-2">
                  <DangerButton
                    className="w-full"
                    onClick={() =>
                      onChange({
                        ...config,
                        header: {
                          ...config.header,
                          navLinks: config.header.navLinks.filter(
                            (n) => n.id !== link.id
                          ),
                        },
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </DangerButton>
                </div>
              </div>

              {link.children && link.children.length > 0 && (
                <div className="space-y-2 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D49653]">
                      Dropdown Sub-Links ({link.children.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const arr = [...config.header.navLinks];
                        arr[idx] = {
                          ...link,
                          children: [
                            ...(link.children ?? []),
                            {
                              id: generateId("sub"),
                              label: "Sub Link",
                              href: "/",
                            },
                          ],
                        };
                        onChange({
                          ...config,
                          header: { ...config.header, navLinks: arr },
                        });
                      }}
                      className="text-xs font-medium text-[#D49653] hover:underline"
                    >
                      + Add Sub-Link
                    </button>
                  </div>
                  {link.children.map((child, cIdx) => (
                    <div key={child.id} className="grid gap-2 md:grid-cols-12">
                      <div className="md:col-span-4">
                        <TextInput
                          value={child.label}
                          onChange={(v) => {
                            const arr = [...config.header.navLinks];
                            const kids = [...(link.children ?? [])];
                            kids[cIdx] = { ...child, label: v };
                            arr[idx] = { ...link, children: kids };
                            onChange({
                              ...config,
                              header: { ...config.header, navLinks: arr },
                            });
                          }}
                        />
                      </div>
                      <div className="md:col-span-6">
                        <TextInput
                          value={child.href}
                          onChange={(v) => {
                            const arr = [...config.header.navLinks];
                            const kids = [...(link.children ?? [])];
                            kids[cIdx] = { ...child, href: v };
                            arr[idx] = { ...link, children: kids };
                            onChange({
                              ...config,
                              header: { ...config.header, navLinks: arr },
                            });
                          }}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <DangerButton
                          className="w-full"
                          onClick={() => {
                            const arr = [...config.header.navLinks];
                            arr[idx] = {
                              ...link,
                              children: (link.children ?? []).filter(
                                (k) => k.id !== child.id
                              ),
                            };
                            onChange({
                              ...config,
                              header: { ...config.header, navLinks: arr },
                            });
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </DangerButton>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Footer SEO, Legal & Attribution Links */}
      <SectionCard
        title="Footer SEO, Legal & Attribution Links"
        description="Controls Food/Drinks accordion links, legal links, copyright notice, and attribution pill."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <FieldLabel label="Copyright Text">
            <TextInput
              value={config.footer.copyrightText}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, copyrightText: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Powered By Text">
            <TextInput
              value={config.footer.poweredByText}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, poweredByText: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Powered By URL">
            <TextInput
              type="url"
              value={config.footer.poweredByUrl}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, poweredByUrl: v },
                })
              }
            />
          </FieldLabel>
        </div>

        {(
          [
            { key: "foodLinks", label: "Food SEO Links" },
            { key: "drinksLinks", label: "Drinks SEO Links" },
            { key: "legalLinks", label: "Legal Links" },
          ] as const
        ).map(({ key, label }) => {
          const list = config.footer[key];
          return (
            <div
              key={key}
              className="mt-5 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D49653]">
                  {label} ({list.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      footer: {
                        ...config.footer,
                        [key]: [...list, { label: "New Link", href: "/" }],
                      },
                    })
                  }
                  className="text-xs font-medium text-[#D49653] hover:underline"
                >
                  + Add Link
                </button>
              </div>
              <div className="space-y-2">
                {list.map((item: FooterLink, idx: number) => (
                  <div key={`${key}-${idx}`} className="grid gap-2 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <TextInput
                        value={item.label}
                        onChange={(v) => {
                          const next = [...list];
                          next[idx] = { ...item, label: v };
                          onChange({
                            ...config,
                            footer: { ...config.footer, [key]: next },
                          });
                        }}
                      />
                    </div>
                    <div className="md:col-span-5">
                      <TextInput
                        value={item.href}
                        onChange={(v) => {
                          const next = [...list];
                          next[idx] = { ...item, href: v };
                          onChange({
                            ...config,
                            footer: { ...config.footer, [key]: next },
                          });
                        }}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <DangerButton
                        className="w-full"
                        onClick={() =>
                          onChange({
                            ...config,
                            footer: {
                              ...config.footer,
                              [key]: list.filter((_, i) => i !== idx),
                            },
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </DangerButton>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </SectionCard>
    </div>
  );
}
