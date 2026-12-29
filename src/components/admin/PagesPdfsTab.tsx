"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { LOCATION_SLUGS } from "@/config/site.config";
import type { PagesConfig, SiteConfig } from "@/types/site";
import {
  formatPkr,
  generateId,
  parsePkrInput,
  pkrToInputValue,
} from "./adminApi";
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
} from "./AdminUi";

interface PagesPdfsTabProps {
  config: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

type PageSubTab =
  | "story"
  | "catering"
  | "beverages"
  | "press"
  | "ourLocations"
  | "pdfMenus"
  | "cities"
  | "giftCards";

const SUBTABS: { id: PageSubTab; label: string }[] = [
  { id: "story", label: "/story" },
  { id: "catering", label: "/page/catering" },
  { id: "beverages", label: "/page/beverages" },
  { id: "press", label: "/page/press-recognition" },
  { id: "ourLocations", label: "/page/our-locations" },
  { id: "pdfMenus", label: "/page/pdf-menus" },
  { id: "cities", label: `/${LOCATION_SLUGS.join(" & /")}` },
  { id: "giftCards", label: "/gift-cards" },
];

export function PagesPdfsTab({ config, onChange }: PagesPdfsTabProps) {
  const [subTab, setSubTab] = useState<PageSubTab>("story");
  const [newDenomPkr, setNewDenomPkr] = useState("5000");
  const pages = config.pages;

  const updatePages = <K extends keyof PagesConfig>(
    key: K,
    value: PagesConfig[K]
  ) => {
    onChange({
      ...config,
      pages: {
        ...config.pages,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-[#1A1A1A] p-3">
        {SUBTABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
              subTab === t.id
                ? "bg-[#D49653] text-[#1A1A1A]"
                : "bg-[#0D0D0D] text-[#D6D6D6] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* /story */}
      {subTab === "story" ? (
        <div className="space-y-6">
          <SectionCard title="/story — Hero & Founder Quote">
            <div className="grid gap-4 md:grid-cols-2">
              <FieldLabel label="Hero Title">
                <TextInput
                  value={pages.story.title}
                  onChange={(v) =>
                    updatePages("story", { ...pages.story, title: v })
                  }
                />
              </FieldLabel>
              <FieldLabel label="Hero Subtitle">
                <TextInput
                  value={pages.story.subtitle}
                  onChange={(v) =>
                    updatePages("story", { ...pages.story, subtitle: v })
                  }
                />
              </FieldLabel>
              <div className="md:col-span-2">
                <ImagePreviewField
                  label="Hero Image URL"
                  value={pages.story.heroImageUrl}
                  onChange={(v) =>
                    updatePages("story", { ...pages.story, heroImageUrl: v })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <FieldLabel label="Founder Quote Text">
                  <TextArea
                    rows={3}
                    value={pages.story.quote.text}
                    onChange={(v) =>
                      updatePages("story", {
                        ...pages.story,
                        quote: { ...pages.story.quote, text: v },
                      })
                    }
                  />
                </FieldLabel>
              </div>
              <FieldLabel label="Quote Author">
                <TextInput
                  value={pages.story.quote.author}
                  onChange={(v) =>
                    updatePages("story", {
                      ...pages.story,
                      quote: { ...pages.story.quote, author: v },
                    })
                  }
                />
              </FieldLabel>
              <FieldLabel label="Quote Role">
                <TextInput
                  value={pages.story.quote.role}
                  onChange={(v) =>
                    updatePages("story", {
                      ...pages.story,
                      quote: { ...pages.story.quote, role: v },
                    })
                  }
                />
              </FieldLabel>
            </div>
          </SectionCard>

          <SectionCard
            title="Story Chapters (4 Chapters)"
            actions={
              <GoldButton
                onClick={() =>
                  updatePages("story", {
                    ...pages.story,
                    chapters: [
                      ...pages.story.chapters,
                      {
                        id: generateId("chap"),
                        roman: "IV",
                        title: "New Chapter",
                        body: "",
                        imageUrl: "",
                        imageAlt: "",
                      },
                    ],
                  })
                }
              >
                <Plus className="h-4 w-4" />
                Add Chapter
              </GoldButton>
            }
          >
            <div className="space-y-4">
              {pages.story.chapters.map((chap, idx) => (
                <div
                  key={chap.id}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#D49653]">
                      Chapter {chap.roman || idx + 1}
                    </span>
                    <DangerButton
                      onClick={() =>
                        updatePages("story", {
                          ...pages.story,
                          chapters: pages.story.chapters.filter(
                            (c) => c.id !== chap.id
                          ),
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                  <div className="grid gap-3 md:grid-cols-4">
                    <FieldLabel label="Roman Numeral">
                      <TextInput
                        value={chap.roman}
                        onChange={(v) => {
                          const arr = [...pages.story.chapters];
                          arr[idx] = { ...chap, roman: v };
                          updatePages("story", { ...pages.story, chapters: arr });
                        }}
                      />
                    </FieldLabel>
                    <div className="md:col-span-3">
                      <FieldLabel label="Chapter Title">
                        <TextInput
                          value={chap.title}
                          onChange={(v) => {
                            const arr = [...pages.story.chapters];
                            arr[idx] = { ...chap, title: v };
                            updatePages("story", { ...pages.story, chapters: arr });
                          }}
                        />
                      </FieldLabel>
                    </div>
                    <div className="md:col-span-4">
                      <FieldLabel label="Body">
                        <TextArea
                          rows={3}
                          value={chap.body}
                          onChange={(v) => {
                            const arr = [...pages.story.chapters];
                            arr[idx] = { ...chap, body: v };
                            updatePages("story", { ...pages.story, chapters: arr });
                          }}
                        />
                      </FieldLabel>
                    </div>
                    <div className="md:col-span-2">
                      <ImagePreviewField
                        label="Chapter Image URL"
                        value={chap.imageUrl}
                        onChange={(v) => {
                          const arr = [...pages.story.chapters];
                          arr[idx] = { ...chap, imageUrl: v };
                          updatePages("story", { ...pages.story, chapters: arr });
                        }}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel label="Image Alt">
                        <TextInput
                          value={chap.imageAlt}
                          onChange={(v) => {
                            const arr = [...pages.story.chapters];
                            arr[idx] = { ...chap, imageAlt: v };
                            updatePages("story", { ...pages.story, chapters: arr });
                          }}
                        />
                      </FieldLabel>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Culinary Philosophy (4 Items)"
            actions={
              <GoldButton
                onClick={() =>
                  updatePages("story", {
                    ...pages.story,
                    philosophyItems: [
                      ...pages.story.philosophyItems,
                      {
                        id: generateId("phil"),
                        title: "New Pillar",
                        description: "",
                      },
                    ],
                  })
                }
              >
                <Plus className="h-4 w-4" />
                Add Pillar
              </GoldButton>
            }
          >
            <div className="mb-4">
              <FieldLabel label="Philosophy Heading">
                <TextInput
                  value={pages.story.philosophyHeading}
                  onChange={(v) =>
                    updatePages("story", {
                      ...pages.story,
                      philosophyHeading: v,
                    })
                  }
                />
              </FieldLabel>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {pages.story.philosophyItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#D49653]">
                      Pillar #{idx + 1}
                    </span>
                    <DangerButton
                      onClick={() =>
                        updatePages("story", {
                          ...pages.story,
                          philosophyItems: pages.story.philosophyItems.filter(
                            (p) => p.id !== item.id
                          ),
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                  <FieldLabel label="Title">
                    <TextInput
                      value={item.title}
                      onChange={(v) => {
                        const arr = [...pages.story.philosophyItems];
                        arr[idx] = { ...item, title: v };
                        updatePages("story", {
                          ...pages.story,
                          philosophyItems: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="Description">
                    <TextArea
                      rows={2}
                      value={item.description}
                      onChange={(v) => {
                        const arr = [...pages.story.philosophyItems];
                        arr[idx] = { ...item, description: v };
                        updatePages("story", {
                          ...pages.story,
                          philosophyItems: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      ) : null}

      {/* /page/catering */}
      {subTab === "catering" ? (
        <div className="space-y-6">
          <SectionCard title="/page/catering — Hero & Intro">
            <div className="grid gap-4 md:grid-cols-2">
              <FieldLabel label="Hero Title">
                <TextInput
                  value={pages.catering.heroTitle}
                  onChange={(v) =>
                    updatePages("catering", { ...pages.catering, heroTitle: v })
                  }
                />
              </FieldLabel>
              <FieldLabel label="Hero Subtitle">
                <TextInput
                  value={pages.catering.heroSubtitle}
                  onChange={(v) =>
                    updatePages("catering", {
                      ...pages.catering,
                      heroSubtitle: v,
                    })
                  }
                />
              </FieldLabel>
              <div className="md:col-span-2">
                <ImagePreviewField
                  label="Hero Image URL"
                  value={pages.catering.heroImageUrl}
                  onChange={(v) =>
                    updatePages("catering", {
                      ...pages.catering,
                      heroImageUrl: v,
                    })
                  }
                />
              </div>
              <FieldLabel label="Intro Heading">
                <TextInput
                  value={pages.catering.introHeading}
                  onChange={(v) =>
                    updatePages("catering", {
                      ...pages.catering,
                      introHeading: v,
                    })
                  }
                />
              </FieldLabel>
              <FieldLabel label="Guest Range Options (comma-separated)">
                <TextInput
                  value={pages.catering.guestOptions.join(", ")}
                  onChange={(v) =>
                    updatePages("catering", {
                      ...pages.catering,
                      guestOptions: v
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </FieldLabel>
              <div className="md:col-span-2">
                <FieldLabel label="Intro Body">
                  <TextArea
                    rows={3}
                    value={pages.catering.introBody}
                    onChange={(v) =>
                      updatePages("catering", {
                        ...pages.catering,
                        introBody: v,
                      })
                    }
                  />
                </FieldLabel>
              </div>
              <div className="md:col-span-2">
                <FieldLabel label="Fulfillment Options">
                  <div className="flex flex-wrap gap-4 pt-1">
                    {(["Delivery", "Pickup"] as const).map((opt) => {
                      const checked = pages.catering.fulfillmentOptions.includes(opt);
                      return (
                        <label
                          key={opt}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#0D0D0D] px-3.5 py-2 text-xs font-medium text-white"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const current = pages.catering.fulfillmentOptions;
                              const next = e.target.checked
                                ? Array.from(new Set([...current, opt]))
                                : current.filter((o) => o !== opt);
                              updatePages("catering", {
                                ...pages.catering,
                                fulfillmentOptions: next.length > 0 ? next : [opt],
                              });
                            }}
                            className="accent-[#D49653]"
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                </FieldLabel>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Catering Intro Gallery Images"
            actions={
              <GoldButton
                onClick={() =>
                  updatePages("catering", {
                    ...pages.catering,
                    extraImages: [
                      ...pages.catering.extraImages,
                      { url: "", alt: "Catering banquet spread" },
                    ],
                  })
                }
              >
                <Plus className="h-4 w-4" />
                Add Image
              </GoldButton>
            }
          >
            <div className="grid gap-4 md:grid-cols-2">
              {pages.catering.extraImages.map((img, idx) => (
                <div
                  key={`cat-img-${idx}`}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#D49653]">
                      Image #{idx + 1}
                    </span>
                    <DangerButton
                      onClick={() =>
                        updatePages("catering", {
                          ...pages.catering,
                          extraImages: pages.catering.extraImages.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                  <ImagePreviewField
                    label="Image URL"
                    value={img.url}
                    onChange={(v) => {
                      const arr = [...pages.catering.extraImages];
                      arr[idx] = { ...img, url: v };
                      updatePages("catering", { ...pages.catering, extraImages: arr });
                    }}
                  />
                  <FieldLabel label="Alt Text">
                    <TextInput
                      value={img.alt}
                      onChange={(v) => {
                        const arr = [...pages.catering.extraImages];
                        arr[idx] = { ...img, alt: v };
                        updatePages("catering", { ...pages.catering, extraImages: arr });
                      }}
                    />
                  </FieldLabel>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Catering Services (4 Cards)"
            actions={
              <GoldButton
                onClick={() =>
                  updatePages("catering", {
                    ...pages.catering,
                    serviceCards: [
                      ...pages.catering.serviceCards,
                      {
                        id: generateId("svc"),
                        title: "New Service",
                        description: "",
                      },
                    ],
                  })
                }
              >
                <Plus className="h-4 w-4" />
                Add Service
              </GoldButton>
            }
          >
            <div className="grid gap-4 md:grid-cols-2">
              {pages.catering.serviceCards.map((card, idx) => (
                <div
                  key={card.id}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#D49653]">
                      Service #{idx + 1}
                    </span>
                    <DangerButton
                      onClick={() =>
                        updatePages("catering", {
                          ...pages.catering,
                          serviceCards: pages.catering.serviceCards.filter(
                            (s) => s.id !== card.id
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
                        const arr = [...pages.catering.serviceCards];
                        arr[idx] = { ...card, title: v };
                        updatePages("catering", {
                          ...pages.catering,
                          serviceCards: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="Description">
                    <TextArea
                      rows={2}
                      value={card.description}
                      onChange={(v) => {
                        const arr = [...pages.catering.serviceCards];
                        arr[idx] = { ...card, description: v };
                        updatePages("catering", {
                          ...pages.catering,
                          serviceCards: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Catering Highlights (3 Cards)"
            actions={
              <GoldButton
                onClick={() =>
                  updatePages("catering", {
                    ...pages.catering,
                    highlightCards: [
                      ...pages.catering.highlightCards,
                      {
                        id: generateId("chl"),
                        title: "New Highlight",
                        description: "",
                        imageUrl: "",
                        imageAlt: "",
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
            <div className="grid gap-4 lg:grid-cols-3">
              {pages.catering.highlightCards.map((card, idx) => (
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
                        updatePages("catering", {
                          ...pages.catering,
                          highlightCards: pages.catering.highlightCards.filter(
                            (h) => h.id !== card.id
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
                        const arr = [...pages.catering.highlightCards];
                        arr[idx] = { ...card, title: v };
                        updatePages("catering", {
                          ...pages.catering,
                          highlightCards: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="Description">
                    <TextArea
                      rows={2}
                      value={card.description}
                      onChange={(v) => {
                        const arr = [...pages.catering.highlightCards];
                        arr[idx] = { ...card, description: v };
                        updatePages("catering", {
                          ...pages.catering,
                          highlightCards: arr,
                        });
                      }}
                    />
                  </FieldLabel>
                  <ImagePreviewField
                    label="Image URL"
                    value={card.imageUrl}
                    onChange={(v) => {
                      const arr = [...pages.catering.highlightCards];
                      arr[idx] = { ...card, imageUrl: v };
                      updatePages("catering", {
                        ...pages.catering,
                        highlightCards: arr,
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      ) : null}

      {/* /page/beverages */}
      {subTab === "beverages" ? (
        <SectionCard
          title="/page/beverages & Drinks Menu"
          actions={
            <GoldButton
              onClick={() =>
                updatePages("beverages", {
                  ...pages.beverages,
                  featuredDrinks: [
                    ...pages.beverages.featuredDrinks,
                    {
                      id: generateId("drk"),
                      name: "New Drink",
                      description: "",
                      category: "Lassi & Sharbat",
                    },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Featured Drink
            </GoldButton>
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Page Title">
              <TextInput
                value={pages.beverages.title}
                onChange={(v) =>
                  updatePages("beverages", { ...pages.beverages, title: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Page Subtitle">
              <TextInput
                value={pages.beverages.subtitle}
                onChange={(v) =>
                  updatePages("beverages", { ...pages.beverages, subtitle: v })
                }
              />
            </FieldLabel>
            <div className="md:col-span-2">
              <FieldLabel label="Intro Copy">
                <TextArea
                  rows={3}
                  value={pages.beverages.intro}
                  onChange={(v) =>
                    updatePages("beverages", { ...pages.beverages, intro: v })
                  }
                />
              </FieldLabel>
            </div>
            <FieldLabel label="Drinks Menu CTA Label">
              <TextInput
                value={pages.beverages.drinksMenuLabel}
                onChange={(v) =>
                  updatePages("beverages", {
                    ...pages.beverages,
                    drinksMenuLabel: v,
                  })
                }
              />
            </FieldLabel>
            <FieldLabel label="Drinks Menu Href">
              <TextInput
                value={pages.beverages.drinksMenuHref}
                onChange={(v) =>
                  updatePages("beverages", {
                    ...pages.beverages,
                    drinksMenuHref: v,
                  })
                }
              />
            </FieldLabel>
            <FieldLabel label="Dedicated Drinks Menu Title (/page/drinks-menu)">
              <TextInput
                value={pages.drinksMenu.title}
                onChange={(v) =>
                  updatePages("drinksMenu", { ...pages.drinksMenu, title: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Dedicated Drinks Menu Subtitle">
              <TextInput
                value={pages.drinksMenu.subtitle}
                onChange={(v) =>
                  updatePages("drinksMenu", { ...pages.drinksMenu, subtitle: v })
                }
              />
            </FieldLabel>
            <div className="md:col-span-2">
              <FieldLabel label="Dedicated Drinks Menu PDF URL (/page/drinks-menu)">
                <TextInput
                  type="url"
                  value={pages.drinksMenu.pdfUrl}
                  onChange={(v) =>
                    updatePages("drinksMenu", { ...pages.drinksMenu, pdfUrl: v })
                  }
                />
              </FieldLabel>
            </div>
          </div>

          {/* Beverages Editorial & Gallery Images */}
          <div className="mt-6 rounded-xl border border-white/10 bg-[#0D0D0D] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D49653]">
                Beverages Photos ({pages.beverages.images.length})
              </span>
              <GoldButton
                onClick={() =>
                  updatePages("beverages", {
                    ...pages.beverages,
                    images: [
                      ...pages.beverages.images,
                      { url: "", alt: "Signature beverage" },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Photo
              </GoldButton>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {pages.beverages.images.map((img, idx) => (
                <div
                  key={`bev-img-${idx}`}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#1A1A1A] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#AAAAAA]">Photo #{idx + 1}</span>
                    <DangerButton
                      onClick={() =>
                        updatePages("beverages", {
                          ...pages.beverages,
                          images: pages.beverages.images.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                  <ImagePreviewField
                    label="Image URL"
                    value={img.url}
                    onChange={(v) => {
                      const arr = [...pages.beverages.images];
                      arr[idx] = { ...img, url: v };
                      updatePages("beverages", { ...pages.beverages, images: arr });
                    }}
                  />
                  <FieldLabel label="Alt Text">
                    <TextInput
                      value={img.alt}
                      onChange={(v) => {
                        const arr = [...pages.beverages.images];
                        arr[idx] = { ...img, alt: v };
                        updatePages("beverages", { ...pages.beverages, images: arr });
                      }}
                    />
                  </FieldLabel>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {pages.beverages.featuredDrinks.map((drink, idx) => (
              <div
                key={drink.id}
                className="grid gap-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 md:grid-cols-4"
              >
                <FieldLabel label="Drink Name">
                  <TextInput
                    value={drink.name}
                    onChange={(v) => {
                      const arr = [...pages.beverages.featuredDrinks];
                      arr[idx] = { ...drink, name: v };
                      updatePages("beverages", {
                        ...pages.beverages,
                        featuredDrinks: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <FieldLabel label="Category">
                  <SelectInput
                    value={drink.category}
                    onChange={(v) => {
                      const arr = [...pages.beverages.featuredDrinks];
                      arr[idx] = {
                        ...drink,
                        category: v as
                          | "Lassi & Sharbat"
                          | "Zero Proof"
                          | "Chai & Kahwa"
                          | "Traditional",
                      };
                      updatePages("beverages", {
                        ...pages.beverages,
                        featuredDrinks: arr,
                      });
                    }}
                    options={[
                      { value: "Lassi & Sharbat", label: "Lassi & Sharbat" },
                      { value: "Zero Proof", label: "Zero Proof" },
                      { value: "Chai & Kahwa", label: "Chai & Kahwa" },
                      { value: "Traditional", label: "Traditional" },
                    ]}
                  />
                </FieldLabel>
                <FieldLabel label="Description">
                  <TextInput
                    value={drink.description}
                    onChange={(v) => {
                      const arr = [...pages.beverages.featuredDrinks];
                      arr[idx] = { ...drink, description: v };
                      updatePages("beverages", {
                        ...pages.beverages,
                        featuredDrinks: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <div className="flex items-end">
                  <DangerButton
                    className="w-full"
                    onClick={() =>
                      updatePages("beverages", {
                        ...pages.beverages,
                        featuredDrinks: pages.beverages.featuredDrinks.filter(
                          (d) => d.id !== drink.id
                        ),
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

      {/* /page/press-recognition */}
      {subTab === "press" ? (
        <SectionCard title="/page/press-recognition — Editorial & Press">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Page Title">
              <TextInput
                value={pages.press.title}
                onChange={(v) =>
                  updatePages("press", { ...pages.press, title: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Page Subtitle">
              <TextInput
                value={pages.press.subtitle}
                onChange={(v) =>
                  updatePages("press", { ...pages.press, subtitle: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Publication Name">
              <TextInput
                value={pages.press.featuredArticle.publication}
                onChange={(v) =>
                  updatePages("press", {
                    ...pages.press,
                    featuredArticle: {
                      ...pages.press.featuredArticle,
                      publication: v,
                    },
                  })
                }
              />
            </FieldLabel>
            <FieldLabel label="Featured Article Title">
              <TextInput
                value={pages.press.featuredArticle.title}
                onChange={(v) =>
                  updatePages("press", {
                    ...pages.press,
                    featuredArticle: {
                      ...pages.press.featuredArticle,
                      title: v,
                    },
                  })
                }
              />
            </FieldLabel>
            <FieldLabel label="Article URL">
              <TextInput
                type="url"
                value={pages.press.featuredArticle.url}
                onChange={(v) =>
                  updatePages("press", {
                    ...pages.press,
                    featuredArticle: {
                      ...pages.press.featuredArticle,
                      url: v,
                    },
                  })
                }
              />
            </FieldLabel>
            <FieldLabel label="CTA Button Label">
              <TextInput
                value={pages.press.featuredArticle.ctaLabel}
                onChange={(v) =>
                  updatePages("press", {
                    ...pages.press,
                    featuredArticle: {
                      ...pages.press.featuredArticle,
                      ctaLabel: v,
                    },
                  })
                }
              />
            </FieldLabel>
            <div className="md:col-span-2">
              <FieldLabel label="Article Summary Copy">
                <TextArea
                  rows={4}
                  value={pages.press.featuredArticle.summary}
                  onChange={(v) =>
                    updatePages("press", {
                      ...pages.press,
                      featuredArticle: {
                        ...pages.press.featuredArticle,
                        summary: v,
                      },
                    })
                  }
                />
              </FieldLabel>
            </div>
          </div>

          {/* Press Editorial & Gallery Images */}
          <div className="mt-6 rounded-xl border border-white/10 bg-[#0D0D0D] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D49653]">
                Press &amp; Dining Room Photos ({pages.press.images.length})
              </span>
              <GoldButton
                onClick={() =>
                  updatePages("press", {
                    ...pages.press,
                    images: [
                      ...pages.press.images,
                      { url: "", alt: "Dining room interior" },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Photo
              </GoldButton>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {pages.press.images.map((img, idx) => (
                <div
                  key={`press-img-${idx}`}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#1A1A1A] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#AAAAAA]">Photo #{idx + 1}</span>
                    <DangerButton
                      onClick={() =>
                        updatePages("press", {
                          ...pages.press,
                          images: pages.press.images.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                  <ImagePreviewField
                    label="Image URL"
                    value={img.url}
                    onChange={(v) => {
                      const arr = [...pages.press.images];
                      arr[idx] = { ...img, url: v };
                      updatePages("press", { ...pages.press, images: arr });
                    }}
                  />
                  <FieldLabel label="Alt Text">
                    <TextInput
                      value={img.alt}
                      onChange={(v) => {
                        const arr = [...pages.press.images];
                        arr[idx] = { ...img, alt: v };
                        updatePages("press", { ...pages.press, images: arr });
                      }}
                    />
                  </FieldLabel>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      ) : null}

      {/* /page/our-locations */}
      {subTab === "ourLocations" ? (
        <SectionCard title="/page/our-locations — Locations Directory">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Page Title">
              <TextInput
                value={pages.ourLocations.title}
                onChange={(v) =>
                  updatePages("ourLocations", { ...pages.ourLocations, title: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Page Subtitle">
              <TextInput
                value={pages.ourLocations.subtitle}
                onChange={(v) =>
                  updatePages("ourLocations", {
                    ...pages.ourLocations,
                    subtitle: v,
                  })
                }
              />
            </FieldLabel>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {pages.ourLocations.cards.map((card, idx) => (
              <div
                key={card.locationSlug}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D49653]">
                  {card.locationSlug} Card
                </span>
                <FieldLabel label="Headline">
                  <TextInput
                    value={card.headline}
                    onChange={(v) => {
                      const arr = [...pages.ourLocations.cards];
                      arr[idx] = { ...card, headline: v };
                      updatePages("ourLocations", {
                        ...pages.ourLocations,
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
                      const arr = [...pages.ourLocations.cards];
                      arr[idx] = { ...card, description: v };
                      updatePages("ourLocations", {
                        ...pages.ourLocations,
                        cards: arr,
                      });
                    }}
                  />
                </FieldLabel>
                <ImagePreviewField
                  label="Card Image URL"
                  value={card.imageUrl}
                  onChange={(v) => {
                    const arr = [...pages.ourLocations.cards];
                    arr[idx] = { ...card, imageUrl: v };
                    updatePages("ourLocations", {
                      ...pages.ourLocations,
                      cards: arr,
                    });
                  }}
                />
                <FieldLabel label="Image Alt">
                  <TextInput
                    value={card.imageAlt}
                    onChange={(v) => {
                      const arr = [...pages.ourLocations.cards];
                      arr[idx] = { ...card, imageAlt: v };
                      updatePages("ourLocations", {
                        ...pages.ourLocations,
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

      {/* /page/pdf-menus */}
      {subTab === "pdfMenus" ? (
        <SectionCard
          title={`/page/pdf-menus (${pages.pdfMenus.items.length} Entries)`}
          description="Full CRUD and ordering for downloadable PDF menus."
          actions={
            <GoldButton
              onClick={() =>
                updatePages("pdfMenus", {
                  ...pages.pdfMenus,
                  items: [
                    ...pages.pdfMenus.items,
                    {
                      id: generateId("pdf"),
                      title: "New PDF Menu",
                      description: "",
                      url: "",
                    },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add PDF Menu
            </GoldButton>
          }
        >
          <div className="mb-5 grid gap-4 md:grid-cols-2">
            <FieldLabel label="Page Title">
              <TextInput
                value={pages.pdfMenus.title}
                onChange={(v) =>
                  updatePages("pdfMenus", { ...pages.pdfMenus, title: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Page Subtitle">
              <TextInput
                value={pages.pdfMenus.subtitle}
                onChange={(v) =>
                  updatePages("pdfMenus", { ...pages.pdfMenus, subtitle: v })
                }
              />
            </FieldLabel>
          </div>

          <div className="space-y-3">
            {pages.pdfMenus.items.map((pdf, idx) => (
              <div
                key={pdf.id}
                className="rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#D49653]">
                    PDF Entry #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <GhostButton
                      disabled={idx === 0}
                      onClick={() => {
                        const arr = [...pages.pdfMenus.items];
                        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                        updatePages("pdfMenus", { ...pages.pdfMenus, items: arr });
                      }}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </GhostButton>
                    <GhostButton
                      disabled={idx === pages.pdfMenus.items.length - 1}
                      onClick={() => {
                        const arr = [...pages.pdfMenus.items];
                        [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                        updatePages("pdfMenus", { ...pages.pdfMenus, items: arr });
                      }}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </GhostButton>
                    <DangerButton
                      onClick={() =>
                        updatePages("pdfMenus", {
                          ...pages.pdfMenus,
                          items: pages.pdfMenus.items.filter((p) => p.id !== pdf.id),
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <FieldLabel label="Menu Title">
                    <TextInput
                      value={pdf.title}
                      onChange={(v) => {
                        const arr = [...pages.pdfMenus.items];
                        arr[idx] = { ...pdf, title: v };
                        updatePages("pdfMenus", { ...pages.pdfMenus, items: arr });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="Description">
                    <TextInput
                      value={pdf.description ?? ""}
                      onChange={(v) => {
                        const arr = [...pages.pdfMenus.items];
                        arr[idx] = { ...pdf, description: v };
                        updatePages("pdfMenus", { ...pages.pdfMenus, items: arr });
                      }}
                    />
                  </FieldLabel>
                  <FieldLabel label="PDF URL">
                    <TextInput
                      type="url"
                      value={pdf.url}
                      onChange={(v) => {
                        const arr = [...pages.pdfMenus.items];
                        arr[idx] = { ...pdf, url: v };
                        updatePages("pdfMenus", { ...pages.pdfMenus, items: arr });
                      }}
                    />
                  </FieldLabel>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {/* Branch landing pages */}
      {subTab === "cities" ? (
        <div className="space-y-6">
          {LOCATION_SLUGS.map((slug) => {
            const city = pages.cityPages[slug];
            return (
              <SectionCard
                key={slug}
                title={`/${slug} Landing Page Copy`}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <FieldLabel label="Page Title">
                    <TextInput
                      value={city.title}
                      onChange={(v) =>
                        updatePages("cityPages", {
                          ...pages.cityPages,
                          [slug]: { ...city, title: v },
                        })
                      }
                    />
                  </FieldLabel>
                  <FieldLabel label="Subtitle">
                    <TextInput
                      value={city.subtitle}
                      onChange={(v) =>
                        updatePages("cityPages", {
                          ...pages.cityPages,
                          [slug]: { ...city, subtitle: v },
                        })
                      }
                    />
                  </FieldLabel>
                  <div className="md:col-span-2">
                    <FieldLabel label="Description">
                      <TextArea
                        rows={3}
                        value={city.description}
                        onChange={(v) =>
                          updatePages("cityPages", {
                            ...pages.cityPages,
                            [slug]: { ...city, description: v },
                          })
                        }
                      />
                    </FieldLabel>
                  </div>
                  <div className="md:col-span-2">
                    <ImagePreviewField
                      label="Hero Image URL"
                      value={city.heroImageUrl}
                      onChange={(v) =>
                        updatePages("cityPages", {
                          ...pages.cityPages,
                          [slug]: { ...city, heroImageUrl: v },
                        })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <FieldLabel label="City Highlights (one per line)">
                      <TextArea
                        rows={3}
                        value={city.highlights.join("\n")}
                        onChange={(v) =>
                          updatePages("cityPages", {
                            ...pages.cityPages,
                            [slug]: {
                              ...city,
                              highlights: v
                                .split("\n")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          })
                        }
                      />
                    </FieldLabel>
                  </div>
                  <FieldLabel label="SEO Title">
                    <TextInput
                      value={city.seoTitle}
                      onChange={(v) =>
                        updatePages("cityPages", {
                          ...pages.cityPages,
                          [slug]: { ...city, seoTitle: v },
                        })
                      }
                    />
                  </FieldLabel>
                  <FieldLabel label="SEO Description">
                    <TextInput
                      value={city.seoDescription}
                      onChange={(v) =>
                        updatePages("cityPages", {
                          ...pages.cityPages,
                          [slug]: { ...city, seoDescription: v },
                        })
                      }
                    />
                  </FieldLabel>
                </div>
              </SectionCard>
            );
          })}
        </div>
      ) : null}

      {/* /gift-cards */}
      {subTab === "giftCards" ? (
        <SectionCard title="/gift-cards — Copy, Denominations & Themes">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Page Title">
              <TextInput
                value={pages.giftCards.title}
                onChange={(v) =>
                  updatePages("giftCards", { ...pages.giftCards, title: v })
                }
              />
            </FieldLabel>
            <FieldLabel label="Subtitle">
              <TextInput
                value={pages.giftCards.subtitle}
                onChange={(v) =>
                  updatePages("giftCards", { ...pages.giftCards, subtitle: v })
                }
              />
            </FieldLabel>
            <div className="md:col-span-2">
              <FieldLabel label="Description">
                <TextArea
                  rows={3}
                  value={pages.giftCards.description}
                  onChange={(v) =>
                    updatePages("giftCards", {
                      ...pages.giftCards,
                      description: v,
                    })
                  }
                />
              </FieldLabel>
            </div>
            <FieldLabel label="Min Amount (PKR)">
              <TextInput
                type="number"
                step="100"
                value={pkrToInputValue(pages.giftCards.minAmountPkr)}
                onChange={(v) =>
                  updatePages("giftCards", {
                    ...pages.giftCards,
                    minAmountPkr: parsePkrInput(v),
                  })
                }
              />
            </FieldLabel>
            <FieldLabel label="Max Amount (PKR)">
              <TextInput
                type="number"
                step="100"
                value={pkrToInputValue(pages.giftCards.maxAmountPkr)}
                onChange={(v) =>
                  updatePages("giftCards", {
                    ...pages.giftCards,
                    maxAmountPkr: parsePkrInput(v),
                  })
                }
              />
            </FieldLabel>
            <FieldLabel
              label="Service Fee (%)"
              hint="Synced with Settings Gift Card Fee Rate"
            >
              <TextInput
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={String(
                  Math.round(
                    (config.settings.giftCardFeeRate ??
                      pages.giftCards.serviceFeeRate ??
                      0.05) * 10000
                  ) / 100
                )}
                onChange={(v) => {
                  const pct = Number.parseFloat(v);
                  const rate = Number.isFinite(pct) && pct >= 0 ? pct / 100 : 0;
                  onChange({
                    ...config,
                    settings: { ...config.settings, giftCardFeeRate: rate },
                    pages: {
                      ...config.pages,
                      giftCards: {
                        ...pages.giftCards,
                        serviceFeeRate: rate,
                      },
                    },
                  });
                }}
              />
            </FieldLabel>
          </div>

          {/* Card Themes Editor */}
          <div className="mt-6 rounded-xl border border-white/10 bg-[#0D0D0D] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D49653]">
                Gift Card Design Themes ({pages.giftCards.themes.length})
              </span>
              <GoldButton
                onClick={() =>
                  updatePages("giftCards", {
                    ...pages.giftCards,
                    themes: [
                      ...pages.giftCards.themes,
                      {
                        id: generateId("theme"),
                        name: "New Theme",
                        headline: `Enjoy ${config.brand.name}`,
                        accentColor: "#D49653",
                        bgColor: "#1A1A1A",
                        pattern: "royal",
                      },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Theme
              </GoldButton>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {pages.giftCards.themes.map((theme, idx) => (
                <div
                  key={theme.id}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#1A1A1A] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      {theme.name} ({theme.id})
                    </span>
                    {pages.giftCards.themes.length > 1 && (
                      <DangerButton
                        onClick={() =>
                          updatePages("giftCards", {
                            ...pages.giftCards,
                            themes: pages.giftCards.themes.filter(
                              (t) => t.id !== theme.id
                            ),
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </DangerButton>
                    )}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <FieldLabel label="Name">
                      <TextInput
                        value={theme.name}
                        onChange={(v) => {
                          const arr = [...pages.giftCards.themes];
                          arr[idx] = { ...theme, name: v };
                          updatePages("giftCards", { ...pages.giftCards, themes: arr });
                        }}
                      />
                    </FieldLabel>
                    <FieldLabel label="Headline">
                      <TextInput
                        value={theme.headline}
                        onChange={(v) => {
                          const arr = [...pages.giftCards.themes];
                          arr[idx] = { ...theme, headline: v };
                          updatePages("giftCards", { ...pages.giftCards, themes: arr });
                        }}
                      />
                    </FieldLabel>
                    <FieldLabel label="Accent Hex">
                      <TextInput
                        value={theme.accentColor}
                        onChange={(v) => {
                          const arr = [...pages.giftCards.themes];
                          arr[idx] = { ...theme, accentColor: v };
                          updatePages("giftCards", { ...pages.giftCards, themes: arr });
                        }}
                      />
                    </FieldLabel>
                    <FieldLabel label="Background Hex">
                      <TextInput
                        value={theme.bgColor}
                        onChange={(v) => {
                          const arr = [...pages.giftCards.themes];
                          arr[idx] = { ...theme, bgColor: v };
                          updatePages("giftCards", { ...pages.giftCards, themes: arr });
                        }}
                      />
                    </FieldLabel>
                  </div>
                  <FieldLabel label="SVG Pattern">
                    <SelectInput
                      value={theme.pattern}
                      onChange={(v) => {
                        const arr = [...pages.giftCards.themes];
                        arr[idx] = {
                          ...theme,
                          pattern: v as "royal" | "birthday" | "holidays" | "thankyou",
                        };
                        updatePages("giftCards", { ...pages.giftCards, themes: arr });
                      }}
                      options={[
                        { value: "royal", label: "Royal Arch" },
                        { value: "birthday", label: "Birthday Sparkler" },
                        { value: "holidays", label: "Festive Mandala" },
                        { value: "thankyou", label: "Thank You Lotus" },
                      ]}
                    />
                  </FieldLabel>
                </div>
              ))}
            </div>
          </div>

          {/* Preset Denominations */}
          <div className="mt-6 rounded-xl border border-white/10 bg-[#0D0D0D] p-4">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#D49653]">
              Preset Denominations (PKR)
            </div>
            <div className="flex flex-wrap gap-2">
              {pages.giftCards.presetAmountsPkr.map((pkr, idx) => (
                <div
                  key={`${pkr}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D49653]/40 bg-[#1A1A1A] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <span className="tabular-nums">{formatPkr(pkr)}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updatePages("giftCards", {
                        ...pages.giftCards,
                        presetAmountsPkr:
                          pages.giftCards.presetAmountsPkr.filter(
                            (_, i) => i !== idx
                          ),
                      })
                    }
                    className="text-[#FF4750] hover:opacity-80"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex max-w-xs gap-2">
              <TextInput
                type="number"
                step="100"
                min="500"
                value={newDenomPkr}
                onChange={setNewDenomPkr}
                placeholder="Amount (PKR)"
              />
              <GoldButton
                onClick={() => {
                  const pkr = parsePkrInput(newDenomPkr);
                  if (pkr <= 0) return;
                  const next = Array.from(
                    new Set([...pages.giftCards.presetAmountsPkr, pkr])
                  ).sort((a, b) => a - b);
                  updatePages("giftCards", {
                    ...pages.giftCards,
                    presetAmountsPkr: next,
                  });
                }}
              >
                <Plus className="h-4 w-4" />
                Add
              </GoldButton>
            </div>
          </div>
        </SectionCard>
      ) : null}
    </div>
  );
}
