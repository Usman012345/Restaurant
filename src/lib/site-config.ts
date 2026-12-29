import { getSiteConfig as getLiveSiteConfig } from "@/lib/store";
import type { SiteConfig } from "@/types/site";

/**
 * Delegates to the unified persistent runtime store so SSR and API routes
 * always read the same live configuration.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  return getLiveSiteConfig();
}
