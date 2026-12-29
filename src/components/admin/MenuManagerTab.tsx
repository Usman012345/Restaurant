"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Plus,
  Search,
  Sliders,
  Trash2,
  X,
} from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import type {
  LocationConfig,
  LocationSlug,
  MenuConfig,
  MenuItem,
  ModifierGroup,
  ModifierOption,
} from "@/types/site";
import {
  formatPkr,
  generateId,
  mutateAdminMenu,
  parsePkrInput,
  pkrToInputValue,
  slugify,
} from "./adminApi";
import {
  ConfirmModal,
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

interface MenuManagerTabProps {
  menuConfig: MenuConfig;
  locations?: Record<LocationSlug, LocationConfig>;
  onMenuChange: (next: MenuConfig) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

function buildLocationRecord<T>(value: T): Record<LocationSlug, T> {
  return LOCATION_SLUGS.reduce(
    (acc, slug) => {
      acc[slug] = value;
      return acc;
    },
    {} as Record<LocationSlug, T>
  );
}

function createEmptyMenuItem(defaultCategory: string): MenuItem {
  return {
    id: generateId("dish"),
    slug: "",
    name: "",
    nameByLocation: {},
    description: "",
    imageUrl: "",
    category: defaultCategory,
    pricePkrByLocation: buildLocationRecord(1500),
    hasVariablePrice: false,
    availableByLocation: buildLocationRecord(true),
    mostOrderedByLocation: buildLocationRecord(false),
    modifiers: [],
    notEligibleForPoints: false,
    dietaryTags: [],
  };
}

export function MenuManagerTab({
  menuConfig,
  locations,
  onMenuChange,
  onNotify,
}: MenuManagerTabProps) {
  const getLocLabel = (slug: LocationSlug) => locations?.[slug]?.shortName ?? slug;
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState<"all" | LocationSlug>("all");
  const [categoryEditorLoc, setCategoryEditorLoc] = useState<LocationSlug>(
    TEMPLATE_CONFIG.regional.defaultLocationSlug
  );
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
  const [savingMenu, setSavingMenu] = useState(false);

  const allCategories = useMemo(() => {
    const set = new Set<string>([
      ...LOCATION_SLUGS.flatMap((slug) => menuConfig.categoriesByLocation[slug] ?? []),
      ...menuConfig.items.map((i) => i.category),
    ]);
    return Array.from(set).filter(Boolean);
  }, [menuConfig]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuConfig.items.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) {
        return false;
      }
      if (locationFilter !== "all" && !item.availableByLocation[locationFilter]) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [menuConfig.items, search, categoryFilter, locationFilter]);

  async function persistMenu(
    mutation: Parameters<typeof mutateAdminMenu>[0],
    nextMenu: MenuConfig,
    successMsg: string
  ) {
    setSavingMenu(true);
    try {
      const updated = await mutateAdminMenu(mutation, nextMenu);
      onMenuChange(updated);
      onNotify("success", successMsg);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to save menu changes."
      );
    } finally {
      setSavingMenu(false);
    }
  }

  async function handleSaveDish() {
    if (!editingItem) return;
    if (!editingItem.name.trim()) {
      onNotify("error", "Dish name is required.");
      return;
    }

    const normalized: MenuItem = {
      ...editingItem,
      slug: editingItem.slug.trim() || slugify(editingItem.name),
      category: editingItem.category.trim() || allCategories[0] || "Chef Specials",
    };

    const exists = menuConfig.items.some((i) => i.id === normalized.id);
    const nextItems = exists
      ? menuConfig.items.map((i) => (i.id === normalized.id ? normalized : i))
      : [normalized, ...menuConfig.items];

    const ensureCat = (cats: string[]) =>
      cats.includes(normalized.category) ? cats : [...cats, normalized.category];

    const nextCategoriesByLocation = LOCATION_SLUGS.reduce(
      (acc, slug) => {
        acc[slug] = ensureCat(menuConfig.categoriesByLocation[slug] ?? []);
        return acc;
      },
      {} as Record<LocationSlug, string[]>
    );

    const nextMenu: MenuConfig = {
      ...menuConfig,
      categoriesByLocation: nextCategoriesByLocation,
      items: nextItems,
    };

    await persistMenu(
      exists
        ? { action: "update_item", id: normalized.id, item: normalized }
        : { action: "create_item", item: normalized },
      nextMenu,
      exists ? `Updated "${normalized.name}".` : `Created "${normalized.name}".`
    );
    setEditingItem(null);
    setIsCreating(false);
  }

  async function handleDeleteDish() {
    if (!deleteTarget) return;
    const nextMenu: MenuConfig = {
      ...menuConfig,
      items: menuConfig.items.filter((i) => i.id !== deleteTarget.id),
    };
    const deletedName = deleteTarget.name;
    const deletedId = deleteTarget.id;
    setDeleteTarget(null);
    await persistMenu(
      { action: "delete_item", id: deletedId },
      nextMenu,
      `Deleted "${deletedName}".`
    );
  }

  async function moveCategory(idx: number, delta: -1 | 1) {
    const list = [...menuConfig.categoriesByLocation[categoryEditorLoc]];
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];

    const nextMenu: MenuConfig = {
      ...menuConfig,
      categoriesByLocation: {
        ...menuConfig.categoriesByLocation,
        [categoryEditorLoc]: list,
      },
    };
    await persistMenu(
      {
        action: "reorder_categories",
        location: categoryEditorLoc,
        categories: list,
        categorySubtitles: menuConfig.categorySubtitles,
      },
      nextMenu,
      `Updated ${categoryEditorLoc} category order.`
    );
  }

  async function handleAddCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const current = menuConfig.categoriesByLocation[categoryEditorLoc];
    if (current.includes(trimmed)) {
      onNotify("error", `Category "${trimmed}" already exists for ${categoryEditorLoc}.`);
      return;
    }
    const nextList = [...current, trimmed];
    const nextMenu: MenuConfig = {
      ...menuConfig,
      categoriesByLocation: {
        ...menuConfig.categoriesByLocation,
        [categoryEditorLoc]: nextList,
      },
    };
    setNewCategoryName("");
    await persistMenu(
      {
        action: "reorder_categories",
        location: categoryEditorLoc,
        categories: nextList,
        categorySubtitles: menuConfig.categorySubtitles,
      },
      nextMenu,
      `Added category "${trimmed}".`
    );
  }

  async function handleRemoveCategory(cat: string) {
    const nextList = menuConfig.categoriesByLocation[categoryEditorLoc].filter(
      (c) => c !== cat
    );
    const nextMenu: MenuConfig = {
      ...menuConfig,
      categoriesByLocation: {
        ...menuConfig.categoriesByLocation,
        [categoryEditorLoc]: nextList,
      },
    };
    await persistMenu(
      {
        action: "reorder_categories",
        location: categoryEditorLoc,
        categories: nextList,
        categorySubtitles: menuConfig.categorySubtitles,
      },
      nextMenu,
      `Removed "${cat}" from ${categoryEditorLoc} categories.`
    );
  }

  async function handleSaveSubtitles() {
    await persistMenu(
      {
        action: "reorder_categories",
        location: categoryEditorLoc,
        categories: menuConfig.categoriesByLocation[categoryEditorLoc],
        categorySubtitles: menuConfig.categorySubtitles,
      },
      menuConfig,
      `Saved ${categoryEditorLoc} category subtitles.`
    );
  }

  const activeCategories = menuConfig.categoriesByLocation[categoryEditorLoc];

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <SectionCard
        title={`Menu Catalog (${menuConfig.items.length} Dishes)`}
        description="Search, filter, create, edit modifiers/pricing per location, and publish immediately via POST /api/admin/menu."
        actions={
          <GoldButton
            onClick={() => {
              setIsCreating(true);
              setEditingItem(createEmptyMenuItem(allCategories[0] ?? "Appetizers"));
            }}
          >
            <Plus className="h-4 w-4" />
            New Dish
          </GoldButton>
        }
      >
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AAAAAA]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes by name, description, or category..."
              className="w-full rounded-[10px] border border-[#707070]/60 bg-[#0D0D0D] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#AAAAAA]/60 focus:border-[#D49653] focus:outline-none"
            />
          </div>
          <SelectInput
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "ALL", label: `All Categories (${allCategories.length})` },
              ...allCategories.map((cat) => ({ value: cat, label: cat })),
            ]}
          />
          <SelectInput
            value={locationFilter}
            onChange={(v) => setLocationFilter(v as "all" | LocationSlug)}
            options={[
              { value: "all", label: "All Locations" },
              ...LOCATION_SLUGS.map((slug) => ({
                value: slug,
                label: `Available: ${getLocLabel(slug)}`,
              })),
            ]}
          />
        </div>

        <div className="mt-4 text-xs text-[#AAAAAA]">
          Showing <span className="font-semibold text-white">{filteredItems.length}</span>{" "}
          of {menuConfig.items.length} items
        </div>

        {/* Dish Table */}
        <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead className="bg-[#0D0D0D] text-[11px] uppercase tracking-wider text-[#AAAAAA]">
              <tr>
                <th className="px-4 py-3">Dish</th>
                <th className="px-4 py-3">Category</th>
                {LOCATION_SLUGS.map((slug) => (
                  <th key={slug} className="px-4 py-3">
                    {getLocLabel(slug)}
                  </th>
                ))}
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-[#1A1A1A]">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-10 w-10 shrink-0 rounded-lg border border-white/10 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0D0D0D] text-[10px] text-[#AAAAAA]">
                          No Img
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-white">{item.name}</div>
                        <div className="max-w-xs truncate text-xs text-[#AAAAAA]">
                          {item.description || "No description"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#D6D6D6]">{item.category}</td>
                  {LOCATION_SLUGS.map((slug) => (
                    <td key={slug} className="px-4 py-3 tabular-nums">
                      <div className="font-medium text-white">
                        {formatPkr(item.pricePkrByLocation[slug] ?? 0)}
                      </div>
                      <div
                        className={`text-[11px] ${
                          item.availableByLocation[slug]
                            ? "text-[#39C769]"
                            : "text-[#FF4750]"
                        }`}
                      >
                        {item.availableByLocation[slug] ? "Available" : "Unavailable"}
                      </div>
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {LOCATION_SLUGS.some(
                        (slug) => item.mostOrderedByLocation[slug]
                      ) ? (
                        <span className="rounded-full bg-[#D49653]/15 px-2 py-0.5 text-[10px] font-medium text-[#D49653]">
                          Most Ordered
                        </span>
                      ) : null}
                      {item.modifiers.length > 0 ? (
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#D6D6D6]">
                          {item.modifiers.length} Mod Group
                          {item.modifiers.length === 1 ? "" : "s"}
                        </span>
                      ) : null}
                      {item.notEligibleForPoints ? (
                        <span className="rounded-full bg-[#FFA166]/15 px-2 py-0.5 text-[10px] text-[#FFA166]">
                          No Points
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <GhostButton
                        onClick={() => {
                          setIsCreating(false);
                          setEditingItem(structuredClone(item));
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </GhostButton>
                      <DangerButton onClick={() => setDeleteTarget(item)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </DangerButton>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#AAAAAA]">
                    No dishes match your search or filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Category Ordering Per Location */}
      <SectionCard
        title="Category Order & Subtitles Per Location"
        description="Reorder menu categories for each branch independently."
        actions={
          <div className="flex rounded-[10px] border border-white/15 bg-[#0D0D0D] p-1">
            {LOCATION_SLUGS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setCategoryEditorLoc(loc)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  categoryEditorLoc === loc
                    ? "bg-[#D49653] text-[#1A1A1A]"
                    : "text-[#D6D6D6] hover:text-white"
                }`}
              >
                {getLocLabel(loc)}
              </button>
            ))}
          </div>
        }
      >
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <div className="flex-1">
            <TextInput
              value={newCategoryName}
              onChange={setNewCategoryName}
              placeholder={`Add new category to ${categoryEditorLoc}...`}
            />
          </div>
          <GoldButton onClick={() => void handleAddCategory()} disabled={savingMenu}>
            <Plus className="h-4 w-4" />
            Add Category
          </GoldButton>
          <GhostButton onClick={() => void handleSaveSubtitles()} disabled={savingMenu}>
            Save Subtitles
          </GhostButton>
        </div>

        <div className="space-y-2">
          {activeCategories.map((cat, idx) => (
            <div
              key={cat}
              className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <span className="w-6 text-xs font-semibold tabular-nums text-[#D49653]">
                  {idx + 1}.
                </span>
                <span className="min-w-[180px] text-sm font-medium text-white">
                  {cat}
                </span>
                <input
                  type="text"
                  value={menuConfig.categorySubtitles[cat] ?? ""}
                  onChange={(e) =>
                    onMenuChange({
                      ...menuConfig,
                      categorySubtitles: {
                        ...menuConfig.categorySubtitles,
                        [cat]: e.target.value,
                      },
                    })
                  }
                  placeholder="Optional category subtitle..."
                  className="flex-1 rounded-lg border border-white/10 bg-[#1A1A1A] px-3 py-1.5 text-xs text-white placeholder-[#AAAAAA]/50 focus:border-[#D49653] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <GhostButton
                  disabled={idx === 0 || savingMenu}
                  onClick={() => void moveCategory(idx, -1)}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </GhostButton>
                <GhostButton
                  disabled={idx === activeCategories.length - 1 || savingMenu}
                  onClick={() => void moveCategory(idx, 1)}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </GhostButton>
                <DangerButton
                  disabled={savingMenu}
                  onClick={() => void handleRemoveCategory(cat)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </DangerButton>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Dish Editor Modal */}
      {editingItem ? (
        <DishEditorModal
          item={editingItem}
          locations={locations}
          isCreating={isCreating}
          categories={allCategories}
          saving={savingMenu}
          onChange={setEditingItem}
          onClose={() => {
            setEditingItem(null);
            setIsCreating(false);
          }}
          onSave={() => void handleSaveDish()}
        />
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Menu Dish"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name ?? ""}" from the menu?`}
        confirmLabel="Delete Dish"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteDish()}
      />
    </div>
  );
}

function DishEditorModal({
  item,
  locations,
  isCreating,
  categories,
  saving,
  onChange,
  onClose,
  onSave,
}: {
  item: MenuItem;
  locations?: Record<LocationSlug, LocationConfig>;
  isCreating: boolean;
  categories: string[];
  saving: boolean;
  onChange: (next: MenuItem) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const getLocLabel = (slug: LocationSlug) => locations?.[slug]?.shortName ?? slug;

  const addModifierGroup = () => {
    const newGroup: ModifierGroup = {
      id: generateId("mg"),
      name: "Spice Level",
      required: false,
      minSelect: 0,
      maxSelect: 1,
      options: [
        {
          id: generateId("mo"),
          name: "Medium",
          priceDeltaPkr: 0,
          defaultSelected: true,
        },
      ],
    };
    onChange({ ...item, modifiers: [...item.modifiers, newGroup] });
  };

  const updateGroup = (gIdx: number, nextGroup: ModifierGroup) => {
    const groups = [...item.modifiers];
    groups[gIdx] = nextGroup;
    onChange({ ...item, modifiers: groups });
  };

  const removeGroup = (gIdx: number) => {
    onChange({
      ...item,
      modifiers: item.modifiers.filter((_, idx) => idx !== gIdx),
    });
  };

  const addOptionToGroup = (gIdx: number) => {
    const group = item.modifiers[gIdx];
    const newOption: ModifierOption = {
      id: generateId("mo"),
      name: "New Option",
      priceDeltaPkr: 0,
      defaultSelected: false,
    };
    updateGroup(gIdx, { ...group, options: [...group.options, newOption] });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#1A1A1A] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0D0D0D] px-6 py-4">
          <div>
            <h3 className="font-display text-2xl text-white">
              {isCreating ? "Create New Dish" : `Edit: ${item.name}`}
            </h3>
            <p className="text-xs text-[#AAAAAA]">
              Configure pricing, availability, loyalty eligibility, and modifier groups.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#AAAAAA] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Dish Name">
              <TextInput
                value={item.name}
                onChange={(v) => onChange({ ...item, name: v })}
                placeholder="Lahori Mutton Karahi"
              />
            </FieldLabel>
            <FieldLabel label="Category">
              <TextInput
                value={item.category}
                onChange={(v) => onChange({ ...item, category: v })}
                placeholder="Choose or type category..."
              />
              {categories.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {categories.slice(0, 8).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onChange({ ...item, category: cat })}
                      className={`rounded-md px-2 py-0.5 text-[10px] ${
                        item.category === cat
                          ? "bg-[#D49653] text-[#1A1A1A]"
                          : "bg-[#0D0D0D] text-[#AAAAAA] hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              ) : null}
            </FieldLabel>

            <FieldLabel label="Slug" hint="Auto-generated if empty">
              <TextInput
                value={item.slug}
                onChange={(v) => onChange({ ...item, slug: v })}
                placeholder="lahori-mutton-karahi"
              />
            </FieldLabel>
            <FieldLabel label="Dietary Tags (comma-separated)">
              <TextInput
                value={(item.dietaryTags ?? []).join(", ")}
                onChange={(v) =>
                  onChange({
                    ...item,
                    dietaryTags: v
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Gluten-Free, Halal, Vegetarian"
              />
            </FieldLabel>

            <div className="md:col-span-2">
              <FieldLabel label="Description">
                <TextArea
                  rows={3}
                  value={item.description}
                  onChange={(v) => onChange({ ...item, description: v })}
                />
              </FieldLabel>
            </div>

            <div className="md:col-span-2">
              <ImagePreviewField
                label="Dish Image URL"
                value={item.imageUrl ?? ""}
                onChange={(v) => onChange({ ...item, imageUrl: v })}
              />
            </div>
          </div>

          {/* Location Pricing & Flags */}
          <div className="grid gap-4 md:grid-cols-2">
            {LOCATION_SLUGS.map((loc) => (
              <div
                key={loc}
                className="space-y-3 rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
              >
                <h4 className="font-display text-lg text-[#D49653]">
                  {getLocLabel(loc)} Settings
                </h4>
                <FieldLabel label={`${getLocLabel(loc)} Price (PKR)`}>
                  <TextInput
                    type="number"
                    step="10"
                    min="0"
                    value={pkrToInputValue(item.pricePkrByLocation[loc] ?? 0)}
                    onChange={(v) =>
                      onChange({
                        ...item,
                        pricePkrByLocation: {
                          ...item.pricePkrByLocation,
                          [loc]: parsePkrInput(v),
                        },
                      })
                    }
                  />
                </FieldLabel>
                <ToggleSwitch
                  checked={item.availableByLocation[loc]}
                  onChange={(checked) =>
                    onChange({
                      ...item,
                      availableByLocation: {
                        ...item.availableByLocation,
                        [loc]: checked,
                      },
                    })
                  }
                  label={`Available in ${getLocLabel(loc)}`}
                />
                <ToggleSwitch
                  checked={item.mostOrderedByLocation[loc]}
                  onChange={(checked) =>
                    onChange({
                      ...item,
                      mostOrderedByLocation: {
                        ...item.mostOrderedByLocation,
                        [loc]: checked,
                      },
                    })
                  }
                  label={`Most Ordered in ${getLocLabel(loc)}`}
                />
              </div>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <ToggleSwitch
              checked={Boolean(item.notEligibleForPoints)}
              onChange={(checked) =>
                onChange({ ...item, notEligibleForPoints: checked })
              }
              label="Not Eligible for Loyalty Points"
              description="Exclude this item from earning or redeeming Rewards points."
            />
            <ToggleSwitch
              checked={Boolean(item.hasVariablePrice)}
              onChange={(checked) => onChange({ ...item, hasVariablePrice: checked })}
              label="Has Variable / Modifier Pricing"
              description="Displays 'Rs. X+' when base price depends on modifiers."
            />
          </div>

          {/* Modifier Groups */}
          <div className="rounded-xl border border-white/10 bg-[#0D0D0D] p-4">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#D49653]" />
                <h4 className="font-display text-lg text-white">
                  Modifier Groups ({item.modifiers.length})
                </h4>
              </div>
              <GhostButton onClick={addModifierGroup}>
                <Plus className="h-3.5 w-3.5" />
                Add Modifier Group
              </GhostButton>
            </div>

            {item.modifiers.length === 0 ? (
              <p className="text-xs text-[#AAAAAA]">
                No modifier groups attached to this dish yet.
              </p>
            ) : (
              <div className="space-y-4">
                {item.modifiers.map((group, gIdx) => (
                  <div
                    key={group.id}
                    className="rounded-xl border border-white/10 bg-[#1A1A1A] p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#D49653]">
                        Group #{gIdx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <GhostButton onClick={() => addOptionToGroup(gIdx)}>
                          <Plus className="h-3.5 w-3.5" />
                          Add Option
                        </GhostButton>
                        <DangerButton onClick={() => removeGroup(gIdx)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </DangerButton>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-4">
                      <div className="sm:col-span-2">
                        <FieldLabel label="Group Name">
                          <TextInput
                            value={group.name}
                            onChange={(v) =>
                              updateGroup(gIdx, { ...group, name: v })
                            }
                          />
                        </FieldLabel>
                      </div>
                      <FieldLabel label="Min Select">
                        <TextInput
                          type="number"
                          min="0"
                          value={group.minSelect}
                          onChange={(v) =>
                            updateGroup(gIdx, {
                              ...group,
                              minSelect: Number.parseInt(v, 10) || 0,
                            })
                          }
                        />
                      </FieldLabel>
                      <FieldLabel label="Max Select">
                        <TextInput
                          type="number"
                          min="1"
                          value={group.maxSelect}
                          onChange={(v) =>
                            updateGroup(gIdx, {
                              ...group,
                              maxSelect: Number.parseInt(v, 10) || 1,
                            })
                          }
                        />
                      </FieldLabel>
                    </div>

                    <div className="mt-3">
                      <ToggleSwitch
                        checked={group.required}
                        onChange={(checked) =>
                          updateGroup(gIdx, {
                            ...group,
                            required: checked,
                            minSelect: checked ? Math.max(1, group.minSelect) : 0,
                          })
                        }
                        label="Required Selection"
                      />
                    </div>

                    <div className="mt-3 space-y-2">
                      {group.options.map((opt, oIdx) => (
                        <div
                          key={opt.id}
                          className="grid gap-2 rounded-lg border border-white/10 bg-[#0D0D0D] p-2.5 sm:grid-cols-12"
                        >
                          <div className="sm:col-span-6">
                            <TextInput
                              value={opt.name}
                              placeholder="Option name"
                              onChange={(v) => {
                                const opts = [...group.options];
                                opts[oIdx] = { ...opt, name: v };
                                updateGroup(gIdx, { ...group, options: opts });
                              }}
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <TextInput
                              type="number"
                              step="10"
                              value={pkrToInputValue(opt.priceDeltaPkr)}
                              placeholder="Upcharge (PKR)"
                              onChange={(v) => {
                                const opts = [...group.options];
                                opts[oIdx] = {
                                  ...opt,
                                  priceDeltaPkr: parsePkrInput(v),
                                };
                                updateGroup(gIdx, { ...group, options: opts });
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 sm:col-span-3">
                            <label className="flex items-center gap-1.5 text-xs text-[#D6D6D6]">
                              <input
                                type="checkbox"
                                checked={Boolean(opt.defaultSelected)}
                                onChange={(e) => {
                                  const opts = [...group.options];
                                  opts[oIdx] = {
                                    ...opt,
                                    defaultSelected: e.target.checked,
                                  };
                                  updateGroup(gIdx, { ...group, options: opts });
                                }}
                                className="accent-[#D49653]"
                              />
                              Default
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const opts = group.options.filter(
                                  (_, idx) => idx !== oIdx
                                );
                                updateGroup(gIdx, { ...group, options: opts });
                              }}
                              className="rounded p-1 text-[#FF4750] hover:bg-[#FF4750]/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-[#0D0D0D] px-6 py-4">
          <GhostButton onClick={onClose}>Cancel</GhostButton>
          <GoldButton onClick={onSave} disabled={saving}>
            {saving ? "Saving..." : isCreating ? "Create Dish" : "Save Dish"}
          </GoldButton>
        </div>
      </div>
    </div>
  );
}
