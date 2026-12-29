"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import type {
  FeaturedDishRef,
  FullBleedBannerConfig,
  GoldBannerConfig,
  GuestReview,
  HomepageConfig,
  LocationSlug,
  MenuItem,
  SiteConfig,
  SplitSectionConfig,
} from "@/types/site";
import { generateId } from "./adminApi";
import {
  DangerButton,
  FieldLabel,
  GhostButton,
  GoldButton,
  ImagePreviewField,
  SectionCard,
  SelectInput,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "./AdminUi";

interface HomepageTabProps {
  config: SiteConfig;
  menuItems: MenuItem[];
  onChange: (next: SiteConfig) => void;
}

type HomepageSectionKey = keyof HomepageConfig;

const SECTION_META: { key: HomepageSectionKey; label: string }[] = [
  { key: "hero", label: "Hero Video Banner" },
  { key: "featuredRail", label: "Featured Dishes Rail" },
  { key: "storyBanner", label: "Story Full-Bleed Banner" },
  { key: "signatureDishesSplit", label: "Signature Dishes Split" },
  { key: "drinksGoldBanner", label: "Drinks Gold Banner" },
  { key: "drinksPhotoStrip", label: "3-Column Drinks Photo Strip" },
  { key: "orderOnlineSplit", label: "Order Online Split" },
  { key: "aroundTheTableGallery", label: "Around the Table Gallery (9 Photos)" },
  { key: "cateringGoldBanner", label: "Catering Gold Banner" },
  { key: "cateringHighlights", label: "3 Catering Highlights" },
  { key: "reservationsSplit", label: "Reservations Split" },
  { key: "heritageBanner", label: "Heritage Full-Bleed Banner" },
  { key: "findYourWay", label: "Find Your Way Addresses" },
  { key: "reviews", label: "Guest Reviews" },
  { key: "rewardsBanner", label: "Rewards Full-Bleed Banner" },
  { key: "connectOnline", label: "Connect Online Social Cards" },
  { key: "faq", label: "Frequently Asked Questions" },
  { key: "ourLocations", label: "Our Locations Showcase" },
];

type SectionWithVisibility<T> = T & { visible?: boolean };

function isSectionVisible<T>(section: T): boolean {
  return (section as SectionWithVisibility<T>).visible !== false;
}

function withVisibility<T extends object>(section: T, visible: boolean): T {
  return { ...section, visible } as T;
}

export function HomepageTab({ config, menuItems, onChange }: HomepageTabProps) {
  const [activeSection, setActiveSection] = useState<HomepageSectionKey>("hero");
  const hp = config.homepage;

  const updateHomepage = <K extends HomepageSectionKey>(
    key: K,
    value: HomepageConfig[K]
  ) => {
    onChange({
      ...config,
      homepage: {
        ...config.homepage,
        [key]: value,
      },
    });
  };

  const toggleSectionVisibility = (key: HomepageSectionKey) => {
    const current = hp[key];
    const nextVisible = !isSectionVisible(current);
    updateHomepage(key, withVisibility(current, nextVisible));
  };

  const renderVisibilityHeader = (key: HomepageSectionKey, title: string) => {
    const visible = isSectionVisible(hp[key]);
    return (
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-xl text-white">{title}</h3>
          <p className="text-xs text-[#AAAAAA]">
            Toggle whether this section renders on the live homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => toggleSectionVisibility(key)}
          className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-xs font-semibold transition-colors ${
            visible
              ? "border-[#39C769]/40 bg-[#39C769]/15 text-[#39C769]"
              : "border-white/15 bg-[#1A1A1A] text-[#AAAAAA]"
          }`}
        >
          {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          {visible ? "Visible on Homepage" : "Hidden on Homepage"}
        </button>
      </div>
    );
  };

  const renderFullBleedEditor = (
    key: "storyBanner" | "heritageBanner" | "rewardsBanner",
    title: string
  ) => {
    const sec = hp[key] as FullBleedBannerConfig;
    const setField = <F extends keyof FullBleedBannerConfig>(
      field: F,
      val: FullBleedBannerConfig[F]
    ) => updateHomepage(key, { ...sec, [field]: val });

    return (
      <SectionCard title={title}>
        {renderVisibilityHeader(key, title)}
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Heading">
            <TextInput value={sec.heading} onChange={(v) => setField("heading", v)} />
          </FieldLabel>
          <FieldLabel label="Button Text">
            <TextInput value={sec.ctaLabel} onChange={(v) => setField("ctaLabel", v)} />
          </FieldLabel>
          <FieldLabel label="Button Href">
            <TextInput value={sec.ctaHref} onChange={(v) => setField("ctaHref", v)} />
          </FieldLabel>
          <FieldLabel label="Image Alt Text">
            <TextInput value={sec.imageAlt} onChange={(v) => setField("imageAlt", v)} />
          </FieldLabel>
          <div className="md:col-span-2">
            <FieldLabel label="Body Copy">
              <TextArea
                rows={3}
                value={sec.body}
                onChange={(v) => setField("body", v)}
              />
            </FieldLabel>
          </div>
          <div className="md:col-span-2">
            <ImagePreviewField
              label="Background Image URL"
              value={sec.imageUrl}
              onChange={(v) => setField("imageUrl", v)}
            />
          </div>
        </div>
      </SectionCard>
    );
  };

  const renderSplitEditor = (
    key: "signatureDishesSplit" | "orderOnlineSplit" | "reservationsSplit",
    title: string
  ) => {
    const sec = hp[key] as SplitSectionConfig;
    const setField = <F extends keyof SplitSectionConfig>(
      field: F,
      val: SplitSectionConfig[F]
    ) => updateHomepage(key, { ...sec, [field]: val });

    return (
      <SectionCard title={title}>
        {renderVisibilityHeader(key, title)}
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Heading">
            <TextInput value={sec.heading} onChange={(v) => setField("heading", v)} />
          </FieldLabel>
          <FieldLabel label="Image Position">
            <SelectInput
              value={sec.imagePosition}
              onChange={(v) => setField("imagePosition", v as "left" | "right")}
              options={[
                { value: "left", label: "Left" },
                { value: "right", label: "Right" },
              ]}
            />
          </FieldLabel>
          <FieldLabel label="Button Text">
            <TextInput value={sec.ctaLabel} onChange={(v) => setField("ctaLabel", v)} />
          </FieldLabel>
          <FieldLabel label="Button Href">
            <TextInput value={sec.ctaHref} onChange={(v) => setField("ctaHref", v)} />
          </FieldLabel>
          <div className="md:col-span-2">
            <FieldLabel label="Body Copy">
              <TextArea
                rows={3}
                value={sec.body}
                onChange={(v) => setField("body", v)}
              />
            </FieldLabel>
          </div>
          <ImagePreviewField
            label="Image URL"
            value={sec.imageUrl}
            onChange={(v) => setField("imageUrl", v)}
          />
          <FieldLabel label="Image Alt Text">
            <TextInput value={sec.imageAlt} onChange={(v) => setField("imageAlt", v)} />
          </FieldLabel>
        </div>
      </SectionCard>
    );
  };

  const renderGoldBannerEditor = (
    key: "drinksGoldBanner" | "cateringGoldBanner",
    title: string
  ) => {
    const sec = hp[key] as GoldBannerConfig;
    const setField = <F extends keyof GoldBannerConfig>(
      field: F,
      val: GoldBannerConfig[F]
    ) => updateHomepage(key, { ...sec, [field]: val });

    return (
      <SectionCard title={title}>
        {renderVisibilityHeader(key, title)}
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Heading">
            <TextInput value={sec.heading} onChange={(v) => setField("heading", v)} />
          </FieldLabel>
          <FieldLabel label="Button Text">
            <TextInput value={sec.ctaLabel} onChange={(v) => setField("ctaLabel", v)} />
          </FieldLabel>
          <div className="md:col-span-2">
            <FieldLabel label="Button Href">
              <TextInput value={sec.ctaHref} onChange={(v) => setField("ctaHref", v)} />
            </FieldLabel>
          </div>
          <div className="md:col-span-2">
            <FieldLabel label="Body Copy">
              <TextArea
                rows={3}
                value={sec.body}
                onChange={(v) => setField("body", v)}
              />
            </FieldLabel>
          </div>
        </div>
      </SectionCard>
    );
  };

  return (
    <div className="space-y-6">
      {/* Section Visibility Quick Matrix */}
      <SectionCard
        title="Homepage Section Visibility & Navigator"
        description="Toggle any of the 18 homepage sections on or off, or select a section below to edit its copy, media, and items."
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SECTION_META.map(({ key, label }) => {
            const visible = isSectionVisible(hp[key]);
            const selected = activeSection === key;
            return (
              <div
                key={key}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                  selected
                    ? "border-[#D49653] bg-[#D49653]/10"
                    : "border-white/10 bg-[#0D0D0D] hover:border-white/25"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveSection(key)}
                  className="flex-1 truncate text-left text-xs font-medium text-white"
                >
                  {label}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(key)}
                  title={visible ? "Hide section" : "Show section"}
                  className={`rounded-md p-1.5 transition-colors ${
                    visible
                      ? "bg-[#39C769]/15 text-[#39C769] hover:bg-[#39C769]/25"
                      : "bg-white/5 text-[#AAAAAA] hover:text-white"
                  }`}
                >
                  {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Active Section Editor */}
      {activeSection === "hero" ? (
        <SectionCard title="Hero Video Banner">
          {renderVisibilityHeader("hero", "Hero Video Banner")}
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Hero Title">
              <TextInput
                value={hp.hero.title}
                onChange={(v) => updateHomepage("hero", { ...hp.hero, title: v })}
              />
            </FieldLabel>
            <FieldLabel label="Hero Subtitle">
              <TextInput
                value={hp.hero.subtitle}
                onChange={(v) => updateHomepage("hero", { ...hp.hero, subtitle: v })}
              />
            </FieldLabel>
            <FieldLabel label="Button Text">
              <TextInput
                value={hp.hero.ctaLabel}
                onChange={(v) => updateHomepage("hero", { ...hp.hero, ctaLabel: v })}
              />
            </FieldLabel>
            <FieldLabel label="Button Href">
              <TextInput
                value={hp.hero.ctaHref}
                onChange={(v) => updateHomepage("hero", { ...hp.hero, ctaHref: v })}
              />
            </FieldLabel>
            <FieldLabel label="Video WebM URL">
              <TextInput
                type="url"
                value={hp.hero.videoWebmUrl}
                onChange={(v) =>
                  updateHomepage("hero", { ...hp.hero, videoWebmUrl: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Video MP4 URL">
              <TextInput
                type="url"
                value={hp.hero.videoMp4Url}
                onChange={(v) =>
                  updateHomepage("hero", { ...hp.hero, videoMp4Url: v })
                }
              />
            </FieldLabel>
            <div className="md:col-span-2">
              <ImagePreviewField
                label="Poster Image URL"
                value={hp.hero.posterUrl}
                onChange={(v) => updateHomepage("hero", { ...hp.hero, posterUrl: v })}
              />
            </div>
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "featuredRail" ? (
        <SectionCard
          title="Featured Dishes Rail"
          actions={
            <GoldButton
              onClick={() => {
                const newDish: FeaturedDishRef = {
                  id: generateId("feat"),
                  name: "Signature Dish",
                  href: "/menu",
                  imageUrl: "",
                  menuItemId: "",
                };
                updateHomepage("featuredRail", {
                  ...hp.featuredRail,
                  items: [...hp.featuredRail.items, newDish],
                });
              }}
            >
              <Plus className="h-4 w-4" />
              Add Featured Dish
            </GoldButton>
          }
        >
          {renderVisibilityHeader("featuredRail", "Featured Dishes Rail")}
          <div className="mb-5 grid gap-4 md:grid-cols-3">
            <FieldLabel label="Section Heading">
              <TextInput
                value={hp.featuredRail.heading}
                onChange={(v) =>
                  updateHomepage("featuredRail", { ...hp.featuredRail, heading: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Button Text">
              <TextInput
                value={hp.featuredRail.ctaLabel}
                onChange={(v) =>
                  updateHomepage("featuredRail", { ...hp.featuredRail, ctaLabel: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Button Href">
              <TextInput
                value={hp.featuredRail.ctaHref}
                onChange={(v) =>
                  updateHomepage("featuredRail", { ...hp.featuredRail, ctaHref: v })
                }
              />
            </FieldLabel>
          </div>

          <div className="space-y-3">
            {hp.featuredRail.items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D49653]">
                    Rail Dish #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <GhostButton
                      disabled={idx === 0}
                      onClick={() => {
                        const arr = [...hp.featuredRail.items];
                        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                        updateHomepage("featuredRail", {
                          ...hp.featuredRail,
                          items: arr,
                        });
                      }}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </GhostButton>
                    <GhostButton
                      disabled={idx === hp.featuredRail.items.length - 1}
                      onClick={() => {
                        const arr = [...hp.featuredRail.items];
                        [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                        updateHomepage("featuredRail", {
                          ...hp.featuredRail,
                          items: arr,
                        });
                      }}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </GhostButton>
                    <DangerButton
                      onClick={() =>
                        updateHomepage("featuredRail", {
                          ...hp.featuredRail,
                          items: hp.featuredRail.items.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <FieldLabel label="Dish Name">
                    <TextInput
                      value={item.name}
                      onChange={(v) => {
                        const arr = [...hp.featuredRail.items];
                        arr[idx] = { ...item, name: v };
                        updateHomepage("featuredRail", {
                          ...hp.featuredRail,
                          items: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="Target Link Href">
                    <TextInput
                      value={item.href}
                      onChange={(v) => {
                        const arr = [...hp.featuredRail.items];
                        arr[idx] = { ...item, href: v };
                        updateHomepage("featuredRail", {
                          ...hp.featuredRail,
                          items: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="Link to Menu Item (Optional)">
                    <SelectInput
                      value={item.menuItemId ?? ""}
                      onChange={(v) => {
                        const arr = [...hp.featuredRail.items];
                        arr[idx] = { ...item, menuItemId: v || undefined };
                        updateHomepage("featuredRail", {
                          ...hp.featuredRail,
                          items: arr,
                        });
                      }}
                      options={[
                        { value: "", label: "— Custom / None —" },
                        ...menuItems.map((m) => ({ value: m.id, label: m.name })),
                      ]}
                    />
                  </FieldLabel>
                  <ImagePreviewField
                    label="Dish Photo URL"
                    value={item.imageUrl}
                    onChange={(v) => {
                      const arr = [...hp.featuredRail.items];
                      arr[idx] = { ...item, imageUrl: v };
                      updateHomepage("featuredRail", {
                        ...hp.featuredRail,
                        items: arr,
                      });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "storyBanner"
        ? renderFullBleedEditor("storyBanner", "Story Full-Bleed Banner")
        : null}
      {activeSection === "signatureDishesSplit"
        ? renderSplitEditor("signatureDishesSplit", "Signature Dishes Split")
        : null}
      {activeSection === "drinksGoldBanner"
        ? renderGoldBannerEditor("drinksGoldBanner", "Drinks Gold Banner")
        : null}

      {activeSection === "drinksPhotoStrip" ? (
        <SectionCard
          title="3-Column Drinks Photo Strip"
          actions={
            <GoldButton
              onClick={() =>
                updateHomepage("drinksPhotoStrip", {
                  ...hp.drinksPhotoStrip,
                  images: [
                    ...hp.drinksPhotoStrip.images,
                    { url: "", alt: "Signature Beverage" },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Photo
            </GoldButton>
          }
        >
          {renderVisibilityHeader("drinksPhotoStrip", "3-Column Drinks Photo Strip")}
          <div className="grid gap-4 md:grid-cols-3">
            {hp.drinksPhotoStrip.images.map((img, idx) => (
              <div
                key={`drink-photo-${idx}`}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#D49653]">
                    Column #{idx + 1}
                  </span>
                  {hp.drinksPhotoStrip.images.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateHomepage("drinksPhotoStrip", {
                          ...hp.drinksPhotoStrip,
                          images: hp.drinksPhotoStrip.images.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-[#FF4750] hover:underline"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <ImagePreviewField
                  label="Photo URL"
                  value={img.url}
                  onChange={(v) => {
                    const arr = [...hp.drinksPhotoStrip.images];
                    arr[idx] = { ...img, url: v };
                    updateHomepage("drinksPhotoStrip", {
                      ...hp.drinksPhotoStrip,
                      images: arr,
                    });
                  }}
                />
                <FieldLabel label="Alt Text">
                  <TextInput
                    value={img.alt}
                    onChange={(v) => {
                      const arr = [...hp.drinksPhotoStrip.images];
                      arr[idx] = { ...img, alt: v };
                      updateHomepage("drinksPhotoStrip", {
                        ...hp.drinksPhotoStrip,
                        images: arr,
                      });
                    }}
                  />
                </FieldLabel>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "orderOnlineSplit"
        ? renderSplitEditor("orderOnlineSplit", "Order Online Split")
        : null}

      {activeSection === "aroundTheTableGallery" ? (
        <SectionCard
          title="Around the Table Gallery (9 Photos)"
          actions={
            <GoldButton
              onClick={() =>
                updateHomepage("aroundTheTableGallery", {
                  ...hp.aroundTheTableGallery,
                  photos: [
                    ...hp.aroundTheTableGallery.photos,
                    { id: generateId("gal"), url: "", alt: "Dining table spread" },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Photo
            </GoldButton>
          }
        >
          {renderVisibilityHeader(
            "aroundTheTableGallery",
            "Around the Table Gallery"
          )}
          <div className="mb-5">
            <FieldLabel label="Gallery Heading">
              <TextInput
                value={hp.aroundTheTableGallery.heading}
                onChange={(v) =>
                  updateHomepage("aroundTheTableGallery", {
                    ...hp.aroundTheTableGallery,
                    heading: v,
                  })
                }
              />
            </FieldLabel>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hp.aroundTheTableGallery.photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#D49653]">
                    Photo #{idx + 1}
                  </span>
                  <DangerButton
                    onClick={() =>
                      updateHomepage("aroundTheTableGallery", {
                        ...hp.aroundTheTableGallery,
                        photos: hp.aroundTheTableGallery.photos.filter(
                          (p) => p.id !== photo.id
                        ),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </DangerButton>
                </div>
                <ImagePreviewField
                  label="Image URL"
                  value={photo.url}
                  onChange={(v) => {
                    const arr = [...hp.aroundTheTableGallery.photos];
                    arr[idx] = { ...photo, url: v };
                    updateHomepage("aroundTheTableGallery", {
                      ...hp.aroundTheTableGallery,
                      photos: arr,
                    });
                  }}
                />
                <FieldLabel label="Caption / Alt Text">
                  <TextInput
                    value={photo.alt}
                    onChange={(v) => {
                      const arr = [...hp.aroundTheTableGallery.photos];
                      arr[idx] = { ...photo, alt: v };
                      updateHomepage("aroundTheTableGallery", {
                        ...hp.aroundTheTableGallery,
                        photos: arr,
                      });
                    }}
                  />
                </FieldLabel>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "cateringGoldBanner"
        ? renderGoldBannerEditor("cateringGoldBanner", "Catering Gold Banner")
        : null}

      {activeSection === "cateringHighlights" ? (
        <SectionCard
          title="3 Catering Highlights"
          actions={
            <GoldButton
              onClick={() =>
                updateHomepage("cateringHighlights", {
                  ...hp.cateringHighlights,
                  cards: [
                    ...hp.cateringHighlights.cards,
                    {
                      id: generateId("cat-hl"),
                      title: "New Highlight",
                      description: "",
                      imageUrl: "",
                      imageAlt: "Catering highlight",
                    },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Highlight
            </GoldButton>
          }
        >
          {renderVisibilityHeader("cateringHighlights", "3 Catering Highlights")}
          <div className="mb-5">
            <FieldLabel label="Section Heading (Optional)">
              <TextInput
                value={hp.cateringHighlights.heading ?? ""}
                onChange={(v) =>
                  updateHomepage("cateringHighlights", {
                    ...hp.cateringHighlights,
                    heading: v,
                  })
                }
              />
            </FieldLabel>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {hp.cateringHighlights.cards.map((card, idx) => (
              <div
                key={card.id}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#D49653]">
                    Highlight #{idx + 1}
                  </span>
                  <DangerButton
                    onClick={() =>
                      updateHomepage("cateringHighlights", {
                        ...hp.cateringHighlights,
                        cards: hp.cateringHighlights.cards.filter(
                          (c) => c.id !== card.id
                        ),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </DangerButton>
                </div>
                <FieldLabel label="Title">
                  <TextInput
                    value={card.title}
                    onChange={(v) => {
                      const arr = [...hp.cateringHighlights.cards];
                      arr[idx] = { ...card, title: v };
                      updateHomepage("cateringHighlights", {
                        ...hp.cateringHighlights,
                        cards: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <FieldLabel label="Description">
                  <TextArea
                    rows={3}
                    value={card.description}
                    onChange={(v) => {
                      const arr = [...hp.cateringHighlights.cards];
                      arr[idx] = { ...card, description: v };
                      updateHomepage("cateringHighlights", {
                        ...hp.cateringHighlights,
                        cards: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <ImagePreviewField
                  label="Image URL"
                  value={card.imageUrl}
                  onChange={(v) => {
                    const arr = [...hp.cateringHighlights.cards];
                    arr[idx] = { ...card, imageUrl: v };
                    updateHomepage("cateringHighlights", {
                      ...hp.cateringHighlights,
                      cards: arr,
                    });
                  }}
                />
                <FieldLabel label="Image Alt">
                  <TextInput
                    value={card.imageAlt}
                    onChange={(v) => {
                      const arr = [...hp.cateringHighlights.cards];
                      arr[idx] = { ...card, imageAlt: v };
                      updateHomepage("cateringHighlights", {
                        ...hp.cateringHighlights,
                        cards: arr,
                      });
                    }}
                  />
                </FieldLabel>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "reservationsSplit"
        ? renderSplitEditor("reservationsSplit", "Reservations Split")
        : null}
      {activeSection === "heritageBanner"
        ? renderFullBleedEditor("heritageBanner", "Heritage Full-Bleed Banner")
        : null}

      {activeSection === "findYourWay" ? (
        <SectionCard title="Find Your Way Addresses">
          {renderVisibilityHeader("findYourWay", "Find Your Way Addresses")}
          <div className="mb-4">
            <FieldLabel label="Section Heading">
              <TextInput
                value={hp.findYourWay.heading}
                onChange={(v) =>
                  updateHomepage("findYourWay", { ...hp.findYourWay, heading: v })
                }
              />
            </FieldLabel>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {hp.findYourWay.addresses.map((addr, idx) => (
              <div
                key={`${addr.locationSlug}-${idx}`}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <FieldLabel label="Location Label">
                  <TextInput
                    value={addr.label}
                    onChange={(v) => {
                      const arr = [...hp.findYourWay.addresses];
                      arr[idx] = { ...addr, label: v };
                      updateHomepage("findYourWay", {
                        ...hp.findYourWay,
                        addresses: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <FieldLabel label="Display Address">
                  <TextInput
                    value={addr.address}
                    onChange={(v) => {
                      const arr = [...hp.findYourWay.addresses];
                      arr[idx] = { ...addr, address: v };
                      updateHomepage("findYourWay", {
                        ...hp.findYourWay,
                        addresses: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <FieldLabel label="Link Href">
                  <TextInput
                    value={addr.href}
                    onChange={(v) => {
                      const arr = [...hp.findYourWay.addresses];
                      arr[idx] = { ...addr, href: v };
                      updateHomepage("findYourWay", {
                        ...hp.findYourWay,
                        addresses: arr,
                      });
                    }}
                  />
                </FieldLabel>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "reviews" ? (
        <SectionCard
          title="Guest Reviews (Full CRUD)"
          actions={
            <GoldButton
              onClick={() => {
                const next: GuestReview = {
                  id: generateId("rev"),
                  author: "Guest Name",
                  rating: 5,
                  text: "",
                  locationSlug: TEMPLATE_CONFIG.regional.defaultLocationSlug,
                  dateLabel: "Recent Guest",
                };
                updateHomepage("reviews", {
                  ...hp.reviews,
                  reviews: [next, ...hp.reviews.reviews],
                });
              }}
            >
              <Plus className="h-4 w-4" />
              Add Review
            </GoldButton>
          }
        >
          {renderVisibilityHeader("reviews", "Guest Reviews")}
          <div className="mb-5">
            <FieldLabel label="Section Heading">
              <TextInput
                value={hp.reviews.heading}
                onChange={(v) =>
                  updateHomepage("reviews", { ...hp.reviews, heading: v })
                }
              />
            </FieldLabel>
          </div>
          <div className="space-y-4">
            {hp.reviews.reviews.map((rev, idx) => (
              <div
                key={rev.id}
                className="rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[#D49653]">
                    {Array.from({ length: rev.rating }).map((_, sIdx) => (
                      <Star key={sIdx} className="h-3.5 w-3.5 fill-[#D49653]" />
                    ))}
                  </div>
                  <DangerButton
                    onClick={() =>
                      updateHomepage("reviews", {
                        ...hp.reviews,
                        reviews: hp.reviews.reviews.filter((r) => r.id !== rev.id),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </DangerButton>
                </div>
                <div className="grid gap-3 md:grid-cols-4">
                  <FieldLabel label="Author">
                    <TextInput
                      value={rev.author}
                      onChange={(v) => {
                        const arr = [...hp.reviews.reviews];
                        arr[idx] = { ...rev, author: v };
                        updateHomepage("reviews", { ...hp.reviews, reviews: arr });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="Rating (1–5)">
                    <SelectInput
                      value={String(rev.rating)}
                      onChange={(v) => {
                        const arr = [...hp.reviews.reviews];
                        arr[idx] = { ...rev, rating: Number.parseInt(v, 10) || 5 };
                        updateHomepage("reviews", { ...hp.reviews, reviews: arr });
                      }}
                      options={[
                        { value: "5", label: "5 Stars" },
                        { value: "4", label: "4 Stars" },
                        { value: "3", label: "3 Stars" },
                        { value: "2", label: "2 Stars" },
                        { value: "1", label: "1 Star" },
                      ]}
                    />
                  </FieldLabel>
                  <FieldLabel label="Location">
                    <SelectInput
                      value={rev.locationSlug ?? ""}
                      onChange={(v) => {
                        const arr = [...hp.reviews.reviews];
                        arr[idx] = {
                          ...rev,
                          locationSlug: (v || undefined) as LocationSlug | undefined,
                        };
                        updateHomepage("reviews", { ...hp.reviews, reviews: arr });
                      }}
                      options={[
                        { value: "", label: "All / Unspecified" },
                        ...LOCATION_SLUGS.map((slug) => ({
                          value: slug,
                          label: config.locations[slug]?.shortName ?? slug,
                        })),
                      ]}
                    />
                  </FieldLabel>
                  <FieldLabel label="Date Label">
                    <TextInput
                      value={rev.dateLabel ?? ""}
                      onChange={(v) => {
                        const arr = [...hp.reviews.reviews];
                        arr[idx] = { ...rev, dateLabel: v };
                        updateHomepage("reviews", { ...hp.reviews, reviews: arr });
                      }}
                    />
                  </FieldLabel>
                  <div className="md:col-span-4">
                    <FieldLabel label="Review Text">
                      <TextArea
                        rows={3}
                        value={rev.text}
                        onChange={(v) => {
                          const arr = [...hp.reviews.reviews];
                          arr[idx] = { ...rev, text: v };
                          updateHomepage("reviews", { ...hp.reviews, reviews: arr });
                        }}
                      />
                    </FieldLabel>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "rewardsBanner"
        ? renderFullBleedEditor("rewardsBanner", "Rewards Full-Bleed Banner")
        : null}

      {activeSection === "connectOnline" ? (
        <SectionCard
          title="Connect Online Social Cards"
          actions={
            <GoldButton
              onClick={() =>
                updateHomepage("connectOnline", {
                  ...hp.connectOnline,
                  cards: [
                    ...hp.connectOnline.cards,
                    {
                      id: generateId("soc"),
                      platform: "instagram",
                      label: "Instagram",
                      handle: "@shahidarbar.lhr",
                      href: "https://instagram.com",
                    },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Social Card
            </GoldButton>
          }
        >
          {renderVisibilityHeader("connectOnline", "Connect Online Social Cards")}
          <div className="mb-4">
            <FieldLabel label="Section Heading">
              <TextInput
                value={hp.connectOnline.heading}
                onChange={(v) =>
                  updateHomepage("connectOnline", { ...hp.connectOnline, heading: v })
                }
              />
            </FieldLabel>
          </div>
          <div className="space-y-3">
            {hp.connectOnline.cards.map((card, idx) => (
              <div
                key={card.id}
                className="grid gap-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 md:grid-cols-5"
              >
                <FieldLabel label="Platform">
                  <SelectInput
                    value={card.platform}
                    onChange={(v) => {
                      const arr = [...hp.connectOnline.cards];
                      arr[idx] = {
                        ...card,
                        platform: v as "instagram" | "facebook",
                      };
                      updateHomepage("connectOnline", {
                        ...hp.connectOnline,
                        cards: arr,
                      });
                    }}
                    options={[
                      { value: "instagram", label: "Instagram" },
                      { value: "facebook", label: "Facebook" },
                    ]}
                  />
                </FieldLabel>
                <FieldLabel label="Label">
                  <TextInput
                    value={card.label}
                    onChange={(v) => {
                      const arr = [...hp.connectOnline.cards];
                      arr[idx] = { ...card, label: v };
                      updateHomepage("connectOnline", {
                        ...hp.connectOnline,
                        cards: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <FieldLabel label="Handle">
                  <TextInput
                    value={card.handle}
                    onChange={(v) => {
                      const arr = [...hp.connectOnline.cards];
                      arr[idx] = { ...card, handle: v };
                      updateHomepage("connectOnline", {
                        ...hp.connectOnline,
                        cards: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <FieldLabel label="URL">
                  <TextInput
                    type="url"
                    value={card.href}
                    onChange={(v) => {
                      const arr = [...hp.connectOnline.cards];
                      arr[idx] = { ...card, href: v };
                      updateHomepage("connectOnline", {
                        ...hp.connectOnline,
                        cards: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <div className="flex items-end">
                  <DangerButton
                    className="w-full"
                    onClick={() =>
                      updateHomepage("connectOnline", {
                        ...hp.connectOnline,
                        cards: hp.connectOnline.cards.filter((c) => c.id !== card.id),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </DangerButton>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "faq" ? (
        <SectionCard
          title="Frequently Asked Questions (Full CRUD)"
          actions={
            <GoldButton
              onClick={() =>
                updateHomepage("faq", {
                  ...hp.faq,
                  items: [
                    ...hp.faq.items,
                    {
                      id: generateId("faq"),
                      question: "New question?",
                      plainAnswer: "",
                      answerHtml: "",
                    },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add FAQ
            </GoldButton>
          }
        >
          {renderVisibilityHeader("faq", "Frequently Asked Questions")}
          <div className="mb-4">
            <FieldLabel label="FAQ Section Heading">
              <TextInput
                value={hp.faq.heading}
                onChange={(v) => updateHomepage("faq", { ...hp.faq, heading: v })}
              />
            </FieldLabel>
          </div>
          <div className="space-y-4">
            {hp.faq.items.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#D49653]">
                    FAQ #{idx + 1}
                  </span>
                  <DangerButton
                    onClick={() =>
                      updateHomepage("faq", {
                        ...hp.faq,
                        items: hp.faq.items.filter((f) => f.id !== item.id),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </DangerButton>
                </div>
                <FieldLabel label="Question">
                  <TextInput
                    value={item.question}
                    onChange={(v) => {
                      const arr = [...hp.faq.items];
                      arr[idx] = { ...item, question: v };
                      updateHomepage("faq", { ...hp.faq, items: arr });
                    }}
                  />
                </FieldLabel>
                <FieldLabel label="Answer (Plain Text)">
                  <TextArea
                    rows={3}
                    value={item.plainAnswer}
                    onChange={(v) => {
                      const arr = [...hp.faq.items];
                      arr[idx] = {
                        ...item,
                        plainAnswer: v,
                        answerHtml: v,
                      };
                      updateHomepage("faq", { ...hp.faq, items: arr });
                    }}
                  />
                </FieldLabel>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {activeSection === "ourLocations" ? (
        <SectionCard title="Our Locations Section">
          {renderVisibilityHeader("ourLocations", "Our Locations Section")}
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Section Heading">
              <TextInput
                value={hp.ourLocations.heading}
                onChange={(v) =>
                  updateHomepage("ourLocations", { ...hp.ourLocations, heading: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Default Selected Location">
              <SelectInput
                value={hp.ourLocations.defaultLocation}
                onChange={(v) =>
                  updateHomepage("ourLocations", {
                    ...hp.ourLocations,
                    defaultLocation: v as LocationSlug,
                  })
                }
                options={LOCATION_SLUGS.map((slug) => ({
                  value: slug,
                  label: config.locations[slug]?.shortName ?? slug,
                }))}
              />
            </FieldLabel>
          </div>
        </SectionCard>
      ) : null}

      {/* Footer Social & App Download Links */}
      <SectionCard
        title="Footer Social & App Download Links"
        description="Controls mobile app download badges, QR code, and global social profile URLs."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="App Download Headline">
            <TextInput
              value={config.footer.appHeadline}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, appHeadline: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="App Download Description">
            <TextInput
              value={config.footer.appDescription}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, appDescription: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Apple App Store URL">
            <TextInput
              type="url"
              value={config.footer.appStoreUrl}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, appStoreUrl: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Google Play Store URL">
            <TextInput
              type="url"
              value={config.footer.googlePlayUrl}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, googlePlayUrl: v },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Instagram URL">
            <TextInput
              type="url"
              value={config.footer.socialLinks.instagram}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: {
                    ...config.footer,
                    socialLinks: {
                      ...config.footer.socialLinks,
                      instagram: v,
                    },
                  },
                })
              }
            />
          </FieldLabel>
          <FieldLabel label="Facebook URL">
            <TextInput
              type="url"
              value={config.footer.socialLinks.facebook}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: {
                    ...config.footer,
                    socialLinks: {
                      ...config.footer.socialLinks,
                      facebook: v,
                    },
                  },
                })
              }
            />
          </FieldLabel>
          <div className="md:col-span-2">
            <ImagePreviewField
              label="App QR Code Image URL"
              value={config.footer.qrCodeUrl}
              onChange={(v) =>
                onChange({
                  ...config,
                  footer: { ...config.footer, qrCodeUrl: v },
                })
              }
              previewBg="light"
            />
          </div>
          <div className="md:col-span-2">
            <ToggleSwitch
              checked={Boolean(config.announcement.enabled)}
              onChange={(checked) =>
                onChange({
                  ...config,
                  announcement: { ...config.announcement, enabled: checked },
                })
              }
              label="Top Announcement Ribbon"
              description="Mirror toggle for the global announcement ribbon above the homepage hero."
            />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
