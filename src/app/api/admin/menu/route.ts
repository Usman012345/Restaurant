import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { LOCATION_SLUGS } from "@/config/site.config";
import { requireAdminSession } from "@/lib/admin-auth";
import { getMenuConfig, saveMenuConfig } from "@/lib/store";
import { formatZodError, locationSlugSchema } from "@/lib/validation";
import type { LocationSlug, MenuConfig, MenuItem, ModifierGroup } from "@/types/site";

export const dynamic = "force-dynamic";

function buildLocationRecordSchema<T extends z.ZodTypeAny>(valueSchema: T) {
  const shape = Object.fromEntries(
    LOCATION_SLUGS.map((slug) => [slug, valueSchema])
  ) as Record<LocationSlug, T>;
  return z.object(shape);
}

const defaultTrueByLocation = Object.fromEntries(
  LOCATION_SLUGS.map((slug) => [slug, true])
) as Record<LocationSlug, boolean>;

const defaultFalseByLocation = Object.fromEntries(
  LOCATION_SLUGS.map((slug) => [slug, false])
) as Record<LocationSlug, boolean>;

const modifierOptionSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  priceDeltaPkr: z.number().int(),
  defaultSelected: z.boolean().optional(),
  childGroups: z.array(z.any()).optional(),
});

const modifierGroupSchema: z.ZodType<ModifierGroup> = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  required: z.boolean(),
  minSelect: z.number().int().min(0),
  maxSelect: z.number().int().min(1),
  options: z.array(modifierOptionSchema),
});

const menuItemInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  slug: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).max(120),
  nameByLocation: buildLocationRecordSchema(z.string().trim().optional()).optional(),
  description: z.string().trim().max(1000).default(""),
  imageUrl: z.string().trim().optional(),
  category: z.string().trim().min(1).max(80),
  pricePkrByLocation: buildLocationRecordSchema(z.number().int().min(0)),
  hasVariablePrice: z.boolean().optional(),
  availableByLocation: buildLocationRecordSchema(z.boolean()).default(
    defaultTrueByLocation
  ),
  mostOrderedByLocation: buildLocationRecordSchema(z.boolean()).default(
    defaultFalseByLocation
  ),
  modifiers: z.array(modifierGroupSchema).default([]),
  notEligibleForPoints: z.boolean().optional(),
  dietaryTags: z.array(z.string().trim()).optional(),
});

const menuActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_item"),
    item: menuItemInputSchema,
  }),
  z.object({
    action: z.literal("update_item"),
    id: z.string().trim().min(1),
    item: menuItemInputSchema.partial(),
  }),
  z.object({
    action: z.literal("delete_item"),
    id: z.string().trim().min(1),
  }),
  z.object({
    action: z.literal("reorder_categories"),
    location: locationSlugSchema,
    categories: z.array(z.string().trim().min(1)).min(1),
    categorySubtitles: z.record(z.string(), z.string()).optional(),
  }),
  z.object({
    action: z.literal("replace_menu"),
    menuConfig: z.object({
      categoriesByLocation: buildLocationRecordSchema(
        z.array(z.string().trim().min(1))
      ),
      categorySubtitles: z.record(z.string(), z.string()),
      items: z.array(menuItemInputSchema),
    }),
  }),
]);

function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "item"}-${crypto.randomBytes(2).toString("hex")}`;
}

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const menuConfig = await getMenuConfig();
    return NextResponse.json(
      { menuConfig },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/admin/menu error:", error);
    return NextResponse.json(
      { error: "Failed to load menu configuration." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json().catch(() => null);
    const parsed = menuActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const current = await getMenuConfig();
    const next: MenuConfig = structuredClone(current);
    const payload = parsed.data;

    if (payload.action === "create_item") {
      const id = payload.item.id || slugifyName(payload.item.name);
      if (next.items.some((item) => item.id === id)) {
        return NextResponse.json(
          { error: `Menu item with ID "${id}" already exists.` },
          { status: 409 }
        );
      }

      const newItem: MenuItem = {
        ...payload.item,
        id,
        slug: payload.item.slug || id,
      };
      next.items.push(newItem);

      for (const loc of LOCATION_SLUGS) {
        if (
          newItem.availableByLocation[loc] &&
          !next.categoriesByLocation[loc].includes(newItem.category)
        ) {
          next.categoriesByLocation[loc].push(newItem.category);
        }
      }

      const saved = await saveMenuConfig(next);
      return NextResponse.json({ menuConfig: saved, item: newItem }, { status: 201 });
    }

    if (payload.action === "update_item") {
      const idx = next.items.findIndex((item) => item.id === payload.id);
      if (idx === -1) {
        return NextResponse.json(
          { error: `Menu item "${payload.id}" not found.` },
          { status: 404 }
        );
      }

      const existing = next.items[idx];
      const updatedItem: MenuItem = {
        ...existing,
        ...payload.item,
        id: existing.id,
        pricePkrByLocation: {
          ...existing.pricePkrByLocation,
          ...payload.item.pricePkrByLocation,
        },
        availableByLocation: {
          ...existing.availableByLocation,
          ...payload.item.availableByLocation,
        },
        mostOrderedByLocation: {
          ...existing.mostOrderedByLocation,
          ...payload.item.mostOrderedByLocation,
        },
      };
      next.items[idx] = updatedItem;

      for (const loc of LOCATION_SLUGS) {
        if (
          updatedItem.availableByLocation[loc] &&
          !next.categoriesByLocation[loc].includes(updatedItem.category)
        ) {
          next.categoriesByLocation[loc].push(updatedItem.category);
        }
      }

      const saved = await saveMenuConfig(next);
      return NextResponse.json(
        { menuConfig: saved, item: updatedItem },
        { status: 200 }
      );
    }

    if (payload.action === "delete_item") {
      const exists = next.items.some((item) => item.id === payload.id);
      if (!exists) {
        return NextResponse.json(
          { error: `Menu item "${payload.id}" not found.` },
          { status: 404 }
        );
      }
      next.items = next.items.filter((item) => item.id !== payload.id);
      const saved = await saveMenuConfig(next);
      return NextResponse.json({ menuConfig: saved }, { status: 200 });
    }

    if (payload.action === "reorder_categories") {
      next.categoriesByLocation[payload.location] = payload.categories;
      if (payload.categorySubtitles) {
        next.categorySubtitles = {
          ...next.categorySubtitles,
          ...payload.categorySubtitles,
        };
      }
      const saved = await saveMenuConfig(next);
      return NextResponse.json({ menuConfig: saved }, { status: 200 });
    }

    // replace_menu
    const normalizedItems: MenuItem[] = payload.menuConfig.items.map((item) => {
      const id = item.id || slugifyName(item.name);
      return {
        ...item,
        id,
        slug: item.slug || id,
      };
    });
    const saved = await saveMenuConfig({
      categoriesByLocation: payload.menuConfig.categoriesByLocation,
      categorySubtitles: payload.menuConfig.categorySubtitles,
      items: normalizedItems,
    });
    return NextResponse.json({ menuConfig: saved }, { status: 200 });
  } catch (error) {
    console.error("POST /api/admin/menu error:", error);
    return NextResponse.json(
      { error: "Failed to update menu configuration." },
      { status: 500 }
    );
  }
}
