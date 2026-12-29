import { NextResponse } from "next/server";
import { isAdminKeyConfigured, requireAdminSession } from "@/lib/admin-auth";
import {
  getMenuConfig,
  getSiteConfig,
  hasKvConfig,
  saveMenuConfig,
  saveSiteConfig,
} from "@/lib/store";
import type { MenuConfig, SiteConfig } from "@/types/site";

export const dynamic = "force-dynamic";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function deepMergeConfig<T>(target: T, patch: unknown): T {
  if (!isPlainObject(target) || !isPlainObject(patch)) {
    return target;
  }

  const output: Record<string, unknown> = { ...target };
  for (const [key, val] of Object.entries(patch)) {
    if (val === undefined) continue;
    const existing = output[key];
    if (isPlainObject(existing) && isPlainObject(val)) {
      output[key] = deepMergeConfig(existing, val);
    } else {
      output[key] = structuredClone(val);
    }
  }
  return output as T;
}

function getEnvStatus() {
  return {
    adminKeyConfigured: isAdminKeyConfigured(),
    sessionSecretConfigured: Boolean(process.env.SESSION_SECRET?.trim()),
    kvConfigured: hasKvConfig(),
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
  };
}

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const [siteConfig, menuConfig] = await Promise.all([
      getSiteConfig(),
      getMenuConfig(),
    ]);

    return NextResponse.json(
      {
        siteConfig,
        menuConfig,
        envStatus: getEnvStatus(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/admin/config error:", error);
    return NextResponse.json(
      { error: "Failed to load admin configuration." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const rawBody: unknown = await request.json().catch(() => null);

    if (!isPlainObject(rawBody)) {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400 }
      );
    }

    const wrapper = rawBody as { siteConfig?: unknown; menuConfig?: unknown };
    const patch = isPlainObject(wrapper.siteConfig)
      ? wrapper.siteConfig
      : (rawBody as Partial<SiteConfig>);
    const current = await getSiteConfig();
    const merged = deepMergeConfig(current, patch);

    if (
      typeof merged.settings.taxRate !== "number" ||
      merged.settings.taxRate < 0 ||
      merged.settings.taxRate > 0.5
    ) {
      return NextResponse.json(
        { error: "settings.taxRate must be between 0 and 0.5." },
        { status: 400 }
      );
    }

    if (
      typeof merged.settings.giftCardFeeRate !== "number" ||
      merged.settings.giftCardFeeRate < 0 ||
      merged.settings.giftCardFeeRate > 0.5
    ) {
      return NextResponse.json(
        { error: "settings.giftCardFeeRate must be between 0 and 0.5." },
        { status: 400 }
      );
    }

    if (
      typeof merged.settings.deliveryFeePkr !== "number" ||
      merged.settings.deliveryFeePkr < 0
    ) {
      return NextResponse.json(
        { error: "settings.deliveryFeePkr must be 0 or greater." },
        { status: 400 }
      );
    }

    const saved = await saveSiteConfig(merged);
    let savedMenu: MenuConfig | undefined;
    if (
      isPlainObject(wrapper.menuConfig) &&
      Array.isArray(wrapper.menuConfig.items) &&
      isPlainObject(wrapper.menuConfig.categoriesByLocation)
    ) {
      savedMenu = await saveMenuConfig(wrapper.menuConfig as unknown as MenuConfig);
    }

    return NextResponse.json(
      {
        siteConfig: saved,
        ...(savedMenu ? { menuConfig: savedMenu } : {}),
        envStatus: getEnvStatus(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/admin/config error:", error);
    return NextResponse.json(
      { error: "Failed to save site configuration." },
      { status: 500 }
    );
  }
}
