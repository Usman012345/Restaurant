"use client";

import React, { useMemo, useState } from "react";
import { Award, Check, Minus, Plus, X } from "lucide-react";
import type {
  CartItem,
  LocationSlug,
  MenuItem,
  ModifierGroup,
  SelectedModifier,
} from "@/types/site";
import { SilkModal } from "@/components/menu/SilkModal";
import {
  calculateModifiersPkr,
  formatPkr,
  getItemName,
  getItemPricePkr,
  isItemAvailable,
  isModifierGroupSatisfied,
} from "@/components/menu/menu-utils";

interface ItemDetailsModalProps {
  item: MenuItem | null;
  location: LocationSlug;
  cartId: string;
  fulfillment: "pickup" | "delivery";
  orderingPaused?: boolean;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

type SelectionMap = Record<string, string[]>;

function initGroupDefaults(group: ModifierGroup, acc: SelectionMap) {
  const defaults = group.options
    .filter((opt) => opt.defaultSelected)
    .slice(0, Math.max(1, group.maxSelect || 1))
    .map((opt) => opt.id);

  if (defaults.length > 0) {
    acc[group.id] = defaults;
    for (const optId of defaults) {
      const opt = group.options.find((o) => o.id === optId);
      if (opt?.childGroups) {
        for (const child of opt.childGroups) {
          initGroupDefaults(child, acc);
        }
      }
    }
  }
}

function clearChildGroupSelections(group: ModifierGroup, next: SelectionMap) {
  delete next[group.id];
  for (const opt of group.options) {
    if (opt.childGroups) {
      for (const child of opt.childGroups) {
        clearChildGroupSelections(child, next);
      }
    }
  }
}

function buildSelectedModifiers(
  groups: ModifierGroup[],
  selections: SelectionMap
): SelectedModifier[] {
  const result: SelectedModifier[] = [];
  for (const group of groups) {
    const selectedIds = selections[group.id] ?? [];
    for (const optId of selectedIds) {
      const opt = group.options.find((o) => o.id === optId);
      if (!opt) continue;
      const nestedSelections = opt.childGroups
        ? buildSelectedModifiers(opt.childGroups, selections)
        : undefined;
      result.push({
        groupId: group.id,
        groupName: group.name,
        optionId: opt.id,
        optionName: opt.name,
        priceDeltaPkr: opt.priceDeltaPkr,
        ...(nestedSelections && nestedSelections.length > 0
          ? { nestedSelections }
          : {}),
      });
    }
  }
  return result;
}

export function ItemDetailsModal({
  item,
  location,
  cartId,
  fulfillment,
  orderingPaused = false,
  onClose,
  onAddToCart,
}: ItemDetailsModalProps) {
  const [prevItemId, setPrevItemId] = useState<string | null>(null);
  const [selections, setSelections] = useState<SelectionMap>({});
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentItemId = item?.id ?? null;
  if (currentItemId !== prevItemId) {
    setPrevItemId(currentItemId);
    const initial: SelectionMap = {};
    if (item) {
      for (const group of item.modifiers ?? []) {
        initGroupDefaults(group, initial);
      }
    }
    setSelections(initial);
    setQuantity(1);
    setSpecialInstructions("");
    setIsSubmitting(false);
  }

  const basePricePkr = item ? getItemPricePkr(item, location) : 0;

  const selectedModifiers = useMemo(() => {
    if (!item) return [];
    return buildSelectedModifiers(item.modifiers ?? [], selections);
  }, [item, selections]);

  const unitPricePkr = useMemo(() => {
    return basePricePkr + calculateModifiersPkr(selectedModifiers);
  }, [basePricePkr, selectedModifiers]);

  const totalPricePkr = unitPricePkr * quantity;

  const allRequiredSatisfied = useMemo(() => {
    if (!item) return false;
    return (item.modifiers ?? []).every((group) => {
      const groupSelected = selectedModifiers.filter(
        (m) => m.groupId === group.id
      );
      return isModifierGroupSatisfied(group, groupSelected);
    });
  }, [item, selectedModifiers]);

  if (!item) return null;

  const available = isItemAvailable(item, location);
  const itemName = getItemName(item, location);
  const hasImage = Boolean(item.imageUrl && item.imageUrl.trim().length > 0);
  const canSubmit = available && allRequiredSatisfied && !orderingPaused && !isSubmitting;

  const handleToggleOption = (group: ModifierGroup, optionId: string) => {
    setSelections((prev) => {
      const next: SelectionMap = { ...prev };
      const current = next[group.id] ?? [];
      const isSingle = group.maxSelect === 1;
      const optObj = group.options.find((o) => o.id === optionId);

      if (isSingle) {
        if (current[0] === optionId) {
          // Optional single-select can be toggled off
          if (!group.required && group.minSelect === 0) {
            next[group.id] = [];
            if (optObj?.childGroups) {
              for (const child of optObj.childGroups) {
                clearChildGroupSelections(child, next);
              }
            }
          }
          return next;
        }

        // Clear child selections of previously chosen option
        const prevOptId = current[0];
        if (prevOptId) {
          const prevOpt = group.options.find((o) => o.id === prevOptId);
          if (prevOpt?.childGroups) {
            for (const child of prevOpt.childGroups) {
              clearChildGroupSelections(child, next);
            }
          }
        }

        next[group.id] = [optionId];
        if (optObj?.childGroups) {
          for (const child of optObj.childGroups) {
            initGroupDefaults(child, next);
          }
        }
        return next;
      }

      // Multi-select
      if (current.includes(optionId)) {
        next[group.id] = current.filter((id) => id !== optionId);
        if (optObj?.childGroups) {
          for (const child of optObj.childGroups) {
            clearChildGroupSelections(child, next);
          }
        }
        return next;
      }

      if (group.maxSelect > 0 && current.length >= group.maxSelect) {
        return prev;
      }

      next[group.id] = [...current, optionId];
      if (optObj?.childGroups) {
        for (const child of optObj.childGroups) {
          initGroupDefaults(child, next);
        }
      }
      return next;
    });
  };

  const renderModifierGroup = (group: ModifierGroup, isNested = false) => {
    const selectedIds = selections[group.id] ?? [];
    const selectedForGroup = buildSelectedModifiers([group], selections);
    const satisfied = isModifierGroupSatisfied(group, selectedForGroup);
    const isSingle = group.maxSelect === 1;
    const selectionHint = isSingle
      ? "Choose 1"
      : group.maxSelect > 1
        ? `Select up to ${group.maxSelect}`
        : "Select options";

    return (
      <div
        key={group.id}
        className={
          isNested
            ? "mt-2 ml-3 rounded-xl border border-mercury-ui-brand-primary/35 bg-[#F3F4F6]/80 p-3.5"
            : "border-t border-gray-200 pt-5"
        }
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3
              className={`font-semibold text-[#0D0D0D] ${
                isNested ? "text-sm" : "text-[15px]"
              }`}
            >
              {group.name}
            </h3>
            <p className="text-xs text-gray-500">{selectionHint}</p>
          </div>

          {group.required ? (
            satisfied ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                Required
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-[#DC2626]">
                Select an option
              </span>
            )
          ) : (
            <span className="inline-flex shrink-0 items-center rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-xs font-medium text-gray-600">
              Optional
            </span>
          )}
        </div>

        <div className="space-y-2">
          {group.options.map((option) => {
            const checked = selectedIds.includes(option.id);
            const atMultiLimit =
              !isSingle &&
              !checked &&
              group.maxSelect > 0 &&
              selectedIds.length >= group.maxSelect;

            return (
              <div key={option.id}>
                <button
                  type="button"
                  disabled={atMultiLimit}
                  onClick={() => handleToggleOption(group, option.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                    checked
                      ? "border-[#0D0D0D] bg-[#F3F4F6]/70"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  } ${atMultiLimit ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center border transition ${
                        isSingle ? "rounded-full" : "rounded-md"
                      } ${
                        checked
                          ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {checked &&
                        (isSingle ? (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        ))}
                    </span>
                    <span className="text-sm font-medium text-[#0D0D0D]">
                      {option.name}
                    </span>
                  </div>

                  {option.priceDeltaPkr > 0 && (
                    <span className="text-xs font-semibold text-gray-700">
                      +{formatPkr(option.priceDeltaPkr)}
                    </span>
                  )}
                </button>

                {/* Nested Conditional Child Groups (e.g. Dal Soup -> Size, Chickpea Salad -> Dressing) */}
                {checked &&
                  option.childGroups &&
                  option.childGroups.length > 0 && (
                    <div className="mt-1 space-y-2">
                      {option.childGroups.map((childGroup) =>
                        renderModifierGroup(childGroup, true)
                      )}
                    </div>
                  )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);

    const cartItem: CartItem = {
      id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      menuItemId: item.id,
      name: itemName,
      imageUrl: item.imageUrl,
      basePricePkr,
      unitPricePkr,
      quantity,
      selectedModifiers,
      specialInstructions: specialInstructions.trim() || undefined,
      notEligibleForPoints: item.notEligibleForPoints,
    };

    const apiPayload = {
      menuItemId: item.id,
      quantity,
      selectedModifiers: selectedModifiers.map((m) => ({
        groupId: m.groupId,
        optionId: m.optionId,
        ...(m.nestedSelections && m.nestedSelections.length > 0
          ? {
              nestedSelections: m.nestedSelections.map((n) => ({
                groupId: n.groupId,
                optionId: n.optionId,
              })),
            }
          : {}),
      })),
      ...(specialInstructions.trim()
        ? { specialInstructions: specialInstructions.trim() }
        : {}),
      locationSlug: location,
      fulfillment,
    };

    try {
      const res = await fetch(
        `/api/storefront/carts/${encodeURIComponent(cartId)}/items`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(apiPayload),
        }
      );
      if (res.status === 404) {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(apiPayload),
        }).catch(() => undefined);
      }
    } catch {
      // Fall back smoothly to SiteProvider local cart state
    }

    onAddToCart(cartItem);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <SilkModal
      open={Boolean(item)}
      onClose={onClose}
      title={itemName}
      maxWidthClass="md:max-w-xl"
      hideHeader
    >
      {/* Close Button Overlay */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close dish details"
        className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#0D0D0D] shadow-md transition hover:bg-white"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto">
        {hasImage && (
          <div className="relative h-56 w-full bg-[#F3F4F6] sm:h-64">
            <img
              src={item.imageUrl}
              alt={itemName}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className={`space-y-5 p-5 sm:p-6 ${!hasImage ? "pt-6" : ""}`}>
          {/* Header Info */}
          <div>
            <div className="flex flex-wrap items-center gap-2 pr-10">
              <h2 className="text-xl font-bold text-[#0D0D0D] sm:text-2xl">
                {itemName}
              </h2>
              {!available && (
                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                  Sold out
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold text-[#0D0D0D]">
                {formatPkr(basePricePkr)}
              </span>
              {item.dietaryTags && item.dietaryTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.dietaryTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-xs font-medium text-gray-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              {item.description}
            </p>

            {/* Loyalty Eligibility Note */}
            <div
              className={`mt-3.5 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium ${
                item.notEligibleForPoints
                  ? "bg-[#F3F4F6] text-gray-600"
                  : "bg-mercury-ui-brand-primary/12 text-mercury-ui-brand-dark"
              }`}
            >
              <Award className="h-3.5 w-3.5 shrink-0" />
              <span>
                {item.notEligibleForPoints
                  ? "Not eligible to pay for with points."
                  : "Sign in to pay with points"}
              </span>
            </div>
          </div>

          {/* Modifier Groups */}
          {(item.modifiers ?? []).length > 0 && (
            <div className="space-y-5">
              {item.modifiers.map((group) => renderModifierGroup(group, false))}
            </div>
          )}

          {/* Special Instructions */}
          <div className="border-t border-gray-200 pt-5">
            <label
              htmlFor="special-instructions"
              className="block text-sm font-semibold text-[#0D0D0D]"
            >
              Special instructions
            </label>
            <p className="mt-0.5 text-xs text-gray-500">
              Add allergies or preparation notes for our kitchen.
            </p>
            <textarea
              id="special-instructions"
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g., No cilantro, extra napkins, light oil..."
              className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-gray-400 focus:border-[#0D0D0D] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Sticky Footer Action Bar */}
      <div className="border-t border-gray-200 bg-white px-5 py-4 sm:px-6">
        {!allRequiredSatisfied && available && (
          <p className="mb-2 text-center text-xs font-medium text-[#DC2626]">
            Please select all required options above to continue.
          </p>
        )}
        {orderingPaused && (
          <p className="mb-2 text-center text-xs font-medium text-amber-700">
            Online ordering is temporarily paused.
          </p>
        )}

        <div className="flex items-center gap-3">
          {/* Quantity Stepper */}
          <div className="flex items-center rounded-full border border-gray-300 bg-[#F3F4F6] p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-xs transition hover:bg-gray-100 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-9 text-center text-sm font-semibold text-[#0D0D0D]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(25, q + 1))}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-xs transition hover:bg-gray-100"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary px-5 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary shadow-sm transition hover:bg-mercury-ui-brand-dark disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
          >
            {!available
              ? "Sold out"
              : isSubmitting
                ? "Adding..."
                : `Add to cart · ${formatPkr(totalPricePkr)}`}
          </button>
        </div>
      </div>
    </SilkModal>
  );
}
