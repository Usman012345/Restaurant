import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import {
  getFullStore,
  replaceBackupStore,
  resetMenuConfig,
  resetSiteConfig,
  type PersistedAppStore,
} from "@/lib/store";
import { formatZodError } from "@/lib/validation";

export const dynamic = "force-dynamic";

const resetRequestSchema = z.object({
  action: z
    .enum(["reset_site", "reset_menu", "reset_all", "import"])
    .optional()
    .default("reset_site"),
  includeMenu: z.boolean().optional(),
  backup: z
    .object({
      siteConfig: z.record(z.unknown()).optional(),
      menuConfig: z.record(z.unknown()).optional(),
      ops: z.record(z.unknown()).optional(),
    })
    .optional(),
});

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const store = await getFullStore();
    return NextResponse.json(
      { backup: store },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/admin/reset error:", error);
    return NextResponse.json(
      { error: "Failed to export backup." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = resetRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const { action, includeMenu, backup } = parsed.data;

    if (action === "import") {
      if (
        !backup ||
        (!backup.siteConfig && !backup.menuConfig && !backup.ops)
      ) {
        return NextResponse.json(
          {
            error:
              "Backup payload must include at least one of siteConfig, menuConfig, or ops.",
          },
          { status: 400 }
        );
      }

      const restored = await replaceBackupStore(
        backup as Partial<PersistedAppStore>
      );
      return NextResponse.json(
        {
          action: "import",
          siteConfig: restored.siteConfig,
          menuConfig: restored.menuConfig,
        },
        { status: 200 }
      );
    }

    if (action === "reset_menu") {
      const menuConfig = await resetMenuConfig();
      return NextResponse.json(
        { action: "reset_menu", menuConfig },
        { status: 200 }
      );
    }

    if (action === "reset_all" || includeMenu) {
      const [siteConfig, menuConfig] = await Promise.all([
        resetSiteConfig(),
        resetMenuConfig(),
      ]);
      return NextResponse.json(
        { action: "reset_all", siteConfig, menuConfig },
        { status: 200 }
      );
    }

    const siteConfig = await resetSiteConfig();
    return NextResponse.json(
      { action: "reset_site", siteConfig },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/admin/reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset configuration." },
      { status: 500 }
    );
  }
}
