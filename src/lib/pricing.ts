import crypto from "node:crypto";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { formatPkr } from "@/lib/format";
import type {
  CartItem,
  CartState,
  LocationSlug,
  MenuConfig,
  MenuItem,
  ModifierGroup,
  ModifierOption,
  SelectedModifier,
  SettingsConfig,
} from "@/types/site";

export class PricingError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "PricingError";
    this.status = status;
  }
}

export interface ModifierSelectionInput {
  groupId: string;
  optionId: string;
  nestedSelections?: ModifierSelectionInput[];
}

export interface CartTotals {
  subtotalPkr: number;
  eligibleSubtotalPkr: number;
  discountPkr: number;
  promoDiscountPkr: number;
  pointsDiscountPkr: number;
  pointsRedeemed: number;
  taxPkr: number;
  deliveryFeePkr: number;
  tipPkr: number;
  totalPkr: number;
  pointsEarned: number;
  itemCount: number;
}

export function findMenuItem(menuConfig: MenuConfig, idOrSlug: string): MenuItem | undefined {
  return menuConfig.items.find(
    (item) => item.id === idOrSlug || item.slug === idOrSlug
  );
}

export function getResolvedItemName(item: MenuItem, location: LocationSlug): string {
  return item.nameByLocation?.[location] ?? item.name;
}

export function sumModifierDeltaPkr(modifiers: SelectedModifier[]): number {
  let total = 0;
  for (const mod of modifiers) {
    total += mod.priceDeltaPkr;
    if (mod.nestedSelections && mod.nestedSelections.length > 0) {
      total += sumModifierDeltaPkr(mod.nestedSelections);
    }
  }
  return total;
}

function resolveModifierGroup(
  group: ModifierGroup,
  directInputs: ModifierSelectionInput[],
  fallbackPool: ModifierSelectionInput[]
): SelectedModifier[] {
  let matching = directInputs.filter((s) => s.groupId === group.id);
  if (matching.length === 0 && fallbackPool.length > 0) {
    matching = fallbackPool.filter((s) => s.groupId === group.id);
  }

  // Deduplicate optionIds while preserving order
  const seenOptions = new Set<string>();
  const uniqueSelections: ModifierSelectionInput[] = [];
  for (const sel of matching) {
    if (!seenOptions.has(sel.optionId)) {
      seenOptions.add(sel.optionId);
      uniqueSelections.push(sel);
    }
  }

  // Auto-apply defaultSelected options when nothing was explicitly provided
  let chosenInputs = uniqueSelections;
  if (chosenInputs.length === 0 && (group.required || group.minSelect > 0)) {
    const defaults = group.options.filter((opt) => opt.defaultSelected);
    if (defaults.length > 0) {
      chosenInputs = defaults.slice(0, group.maxSelect).map((opt) => ({
        groupId: group.id,
        optionId: opt.id,
      }));
    }
  }

  if (chosenInputs.length < group.minSelect) {
    throw new PricingError(
      `Modifier group "${group.name}" requires at least ${group.minSelect} selection(s).`
    );
  }

  if (group.maxSelect > 0 && chosenInputs.length > group.maxSelect) {
    throw new PricingError(
      `Modifier group "${group.name}" allows at most ${group.maxSelect} selection(s).`
    );
  }

  const resolved: SelectedModifier[] = [];
  for (const input of chosenInputs) {
    const option: ModifierOption | undefined = group.options.find(
      (opt) => opt.id === input.optionId
    );
    if (!option) {
      throw new PricingError(
        `Invalid option "${input.optionId}" for modifier group "${group.name}".`
      );
    }

    let nestedSelections: SelectedModifier[] | undefined;
    if (option.childGroups && option.childGroups.length > 0) {
      nestedSelections = [];
      for (const childGroup of option.childGroups) {
        const childResolved = resolveModifierGroup(
          childGroup,
          input.nestedSelections ?? [],
          fallbackPool
        );
        nestedSelections.push(...childResolved);
      }
      if (nestedSelections.length === 0) {
        nestedSelections = undefined;
      }
    }

    resolved.push({
      groupId: group.id,
      groupName: group.name,
      optionId: option.id,
      optionName: option.name,
      priceDeltaPkr: option.priceDeltaPkr,
      ...(nestedSelections ? { nestedSelections } : {}),
    });
  }

  return resolved;
}

export function resolveModifiersForItem(
  item: MenuItem,
  rawSelections: ModifierSelectionInput[] = []
): SelectedModifier[] {
  const resolved: SelectedModifier[] = [];
  for (const group of item.modifiers) {
    resolved.push(...resolveModifierGroup(group, rawSelections, rawSelections));
  }
  return resolved;
}

export function resolveMenuItemSelection(params: {
  menuConfig: MenuConfig;
  menuItemId: string;
  locationSlug: LocationSlug;
  quantity: number;
  rawModifiers?: ModifierSelectionInput[];
  specialInstructions?: string;
  existingId?: string;
  addedByName?: string;
}): CartItem {
  const {
    menuConfig,
    menuItemId,
    locationSlug,
    quantity,
    rawModifiers = [],
    specialInstructions,
    existingId,
    addedByName,
  } = params;

  const menuItem = findMenuItem(menuConfig, menuItemId);
  if (!menuItem) {
    throw new PricingError(`Menu item "${menuItemId}" not found.`, 404);
  }

  if (!menuItem.availableByLocation[locationSlug]) {
    throw new PricingError(
      `"${menuItem.name}" is currently unavailable at the ${locationSlug} location.`,
      400
    );
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new PricingError("Quantity must be an integer between 1 and 99.", 400);
  }

  const basePricePkr = menuItem.pricePkrByLocation[locationSlug];
  const selectedModifiers = resolveModifiersForItem(menuItem, rawModifiers);
  const modifierDeltaPkr = sumModifierDeltaPkr(selectedModifiers);
  const unitPricePkr = basePricePkr + modifierDeltaPkr;

  const trimmedInstructions =
    typeof specialInstructions === "string" && specialInstructions.trim().length > 0
      ? specialInstructions.trim().slice(0, 300)
      : undefined;

  return {
    id: existingId || crypto.randomUUID(),
    menuItemId: menuItem.id,
    name: getResolvedItemName(menuItem, locationSlug),
    imageUrl: menuItem.imageUrl,
    basePricePkr,
    unitPricePkr,
    quantity,
    selectedModifiers,
    ...(trimmedInstructions ? { specialInstructions: trimmedInstructions } : {}),
    ...(menuItem.notEligibleForPoints ? { notEligibleForPoints: true } : {}),
    ...(addedByName ? { addedByName } : {}),
  };
}

export function extractModifierInputs(
  selected: SelectedModifier[]
): ModifierSelectionInput[] {
  return selected.map((mod) => ({
    groupId: mod.groupId,
    optionId: mod.optionId,
    ...(mod.nestedSelections && mod.nestedSelections.length > 0
      ? { nestedSelections: extractModifierInputs(mod.nestedSelections) }
      : {}),
  }));
}

export function repriceCartItems(
  menuConfig: MenuConfig,
  locationSlug: LocationSlug,
  items: CartItem[]
): CartItem[] {
  const repriced: CartItem[] = [];

  for (const item of items) {
    try {
      const resolved = resolveMenuItemSelection({
        menuConfig,
        menuItemId: item.menuItemId,
        locationSlug,
        quantity: item.quantity,
        rawModifiers: extractModifierInputs(item.selectedModifiers ?? []),
        specialInstructions: item.specialInstructions,
        existingId: item.id,
        addedByName: item.addedByName,
      });
      repriced.push(resolved);
    } catch {
      // Drop unavailable or removed items safely when repricing existing carts
    }
  }

  return repriced;
}

function serializeModifiersSignature(mods: SelectedModifier[]): string {
  return [...mods]
    .sort((a, b) => `${a.groupId}:${a.optionId}`.localeCompare(`${b.groupId}:${b.optionId}`))
    .map((m) => {
      const nested = m.nestedSelections
        ? serializeModifiersSignature(m.nestedSelections)
        : "";
      return `${m.groupId}=${m.optionId}[${nested}]`;
    })
    .join("|");
}

export function areCartItemsMergeable(a: CartItem, b: CartItem): boolean {
  return (
    a.menuItemId === b.menuItemId &&
    (a.specialInstructions ?? "") === (b.specialInstructions ?? "") &&
    (a.addedByName ?? "") === (b.addedByName ?? "") &&
    serializeModifiersSignature(a.selectedModifiers) ===
      serializeModifiersSignature(b.selectedModifiers)
  );
}

export function computePromoDiscountPkr(
  promoCode: string | undefined,
  subtotalPkr: number
): number {
  if (!promoCode || subtotalPkr <= 0) return 0;
  const code = promoCode.trim().toUpperCase();
  const rule = TEMPLATE_CONFIG.identifiers.promoCodes[code];
  if (!rule) return 0;

  if (typeof rule.minSubtotalPkr === "number" && subtotalPkr < rule.minSubtotalPkr) {
    return 0;
  }

  if (rule.type === "percent") {
    return Math.min(subtotalPkr, Math.round(subtotalPkr * (rule.value / 100)));
  }

  return Math.min(subtotalPkr, Math.round(rule.value));
}

export function computeCartTotals(
  cart: Pick<
    CartState,
    "items" | "fulfillment" | "tipPercent" | "customTipPkr" | "promoCode" | "redeemPoints"
  >,
  settings: SettingsConfig,
  options?: { availableLoyaltyPoints?: number }
): CartTotals {
  let subtotalPkr = 0;
  let eligibleSubtotalPkr = 0;
  let itemCount = 0;

  for (const item of cart.items) {
    const lineTotal = item.unitPricePkr * item.quantity;
    subtotalPkr += lineTotal;
    itemCount += item.quantity;
    if (!item.notEligibleForPoints) {
      eligibleSubtotalPkr += lineTotal;
    }
  }

  const promoDiscountPkr = computePromoDiscountPkr(
    cart.promoCode,
    subtotalPkr
  );
  const remainingAfterPromo = Math.max(0, subtotalPkr - promoDiscountPkr);

  const requestedPoints =
    typeof cart.redeemPoints === "number" && cart.redeemPoints > 0
      ? Math.floor(cart.redeemPoints)
      : 0;
  const cappedByBalance =
    typeof options?.availableLoyaltyPoints === "number"
      ? Math.min(requestedPoints, Math.max(0, options.availableLoyaltyPoints))
      : requestedPoints;
  // 1 loyalty point = Rs. 1 (whole PKR rupees)
  const pointsDiscountPkr = Math.min(remainingAfterPromo, cappedByBalance);
  const pointsRedeemed = pointsDiscountPkr;

  const discountPkr = promoDiscountPkr + pointsDiscountPkr;
  const taxablePkr = Math.max(0, subtotalPkr - discountPkr);
  const taxPkr = Math.round(taxablePkr * settings.taxRate);

  const deliveryFeePkr =
    cart.fulfillment === "delivery" && cart.items.length > 0
      ? settings.deliveryFeePkr
      : 0;

  const tipPkr =
    cart.items.length === 0
      ? 0
      : typeof cart.customTipPkr === "number" && cart.customTipPkr >= 0
        ? Math.round(cart.customTipPkr)
        : Math.round(subtotalPkr * ((cart.tipPercent ?? 0) / 100));

  const totalPkr = taxablePkr + taxPkr + deliveryFeePkr + tipPkr;

  const eligibleUnits =
    Math.max(0, eligibleSubtotalPkr - Math.min(eligibleSubtotalPkr, discountPkr)) /
    100;
  const pointsEarned = Math.round(
    eligibleUnits * settings.loyaltyPointsPerUnit
  );

  return {
    subtotalPkr,
    eligibleSubtotalPkr,
    discountPkr,
    promoDiscountPkr,
    pointsDiscountPkr,
    pointsRedeemed,
    taxPkr,
    deliveryFeePkr,
    tipPkr,
    totalPkr,
    pointsEarned,
    itemCount,
  };
}

export function computeGiftCardFeePkr(
  subtotalPkr: number,
  giftCardFeeRate: number
): number {
  return Math.round(subtotalPkr * giftCardFeeRate);
}

export { formatPkr };
