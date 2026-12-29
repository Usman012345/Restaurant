import Link from "next/link";
import { ArrowRight, Star, Tag, UtensilsCrossed } from "lucide-react";
import {
  LOCATION_SLUGS,
  TEMPLATE_CONFIG,
  type TaxonomyDefinition,
} from "@/config/site.config";
import { DEFAULT_MENU_CONFIG } from "@/data/menu-catalog";
import { formatPkr } from "@/lib/format";
import type { MenuConfig, MenuItem, SiteConfig } from "@/types/site";

export type TaxonomyKind = "food" | "drinks" | "tags";

interface TaxonomyMeta {
  title: string;
  eyebrow: string;
  description: string;
  items: MenuItem[];
}

function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function matchesTaxonomyDefinition(
  item: MenuItem,
  def: TaxonomyDefinition
): boolean {
  if (
    def.mostOrdered &&
    LOCATION_SLUGS.some((loc) => item.mostOrderedByLocation[loc])
  ) {
    return true;
  }
  if (def.categories && def.categories.includes(item.category)) {
    return true;
  }
  if (def.keywords && def.keywords.length > 0) {
    const haystack = `${item.name} ${item.category} ${item.description}`.toLowerCase();
    return def.keywords.some((kw) => haystack.includes(kw.toLowerCase()));
  }
  return false;
}

export function resolveTaxonomyData(
  kind: TaxonomyKind,
  rawSlug: string,
  site: SiteConfig,
  menu: MenuConfig = DEFAULT_MENU_CONFIG
): TaxonomyMeta {
  const slug = rawSlug.toLowerCase();
  const allItems = menu.items;
  const branchListText = LOCATION_SLUGS.map(
    (locSlug) => site.locations[locSlug]?.shortName ?? locSlug
  ).join(" and ");

  if (kind === "food") {
    const entry = TEMPLATE_CONFIG.taxonomies.food[slug];
    if (entry) {
      const matched = allItems.filter((item) =>
        matchesTaxonomyDefinition(item, entry)
      );
      return {
        title: entry.title,
        eyebrow: entry.eyebrow,
        description: entry.description,
        items: (matched.length > 0 ? matched : allItems).slice(0, 12),
      };
    }
  }

  if (kind === "drinks") {
    const entry = TEMPLATE_CONFIG.taxonomies.drinks[slug];
    if (entry) {
      const matched = allItems.filter((item) =>
        matchesTaxonomyDefinition(item, entry)
      );
      return {
        title: entry.title,
        eyebrow: entry.eyebrow,
        description: entry.description,
        items: matched.slice(0, 12),
      };
    }

    const fallbackDrinkDef = TEMPLATE_CONFIG.taxonomies.drinks.drinks;
    const drinkItems = fallbackDrinkDef
      ? allItems.filter((item) =>
          matchesTaxonomyDefinition(item, fallbackDrinkDef)
        )
      : allItems.filter((item) =>
          /chai|lassi|sharbat|cooler|drink/i.test(item.category)
        );

    return {
      title: `${titleCaseSlug(slug)} — Drinks & Refreshers`,
      eyebrow: "Pair Perfectly With Every Meal",
      description:
        site.pages.beverages.subtitle ||
        "Enjoy house-churned lassi, zafrani sharbats, botanical coolers, and slow-simmered Kashmiri chai.",
      items: drinkItems.slice(0, 12),
    };
  }

  // Tags & dynamic food fallback
  const tagItems = allItems.filter((item) => {
    const tags = (item.dietaryTags ?? []).map((t) =>
      t.toLowerCase().replace(/\s+/g, "-")
    );
    if (tags.includes(slug)) return true;
    if (slug === "most-ordered") {
      return LOCATION_SLUGS.some((loc) => item.mostOrderedByLocation[loc]);
    }
    const haystack = `${item.name} ${item.category} ${item.description}`.toLowerCase();
    return haystack.includes(slug.replace(/-/g, " "));
  });

  const friendlyTag = titleCaseSlug(slug);
  return {
    title: `${friendlyTag} Menu Selections`,
    eyebrow: "Curated Collection",
    description: `Explore ${friendlyTag.toLowerCase()} dishes freshly prepared at ${site.brand.name} in ${branchListText}, ${TEMPLATE_CONFIG.regional.cityRegionLabel}.`,
    items: (tagItems.length > 0 ? tagItems : allItems.slice(0, 9)).slice(0, 12),
  };
}

interface TaxonomyLandingViewProps {
  kind: TaxonomyKind;
  slug: string;
  site: SiteConfig;
  menu?: MenuConfig;
}

export function TaxonomyLandingView({
  kind,
  slug,
  site,
  menu,
}: TaxonomyLandingViewProps) {
  const data = resolveTaxonomyData(kind, slug, site, menu);
  const reviews = site.homepage.reviews.reviews.slice(0, 2);
  const defaultLoc = site.homepage.ourLocations.defaultLocation;
  const locationList = LOCATION_SLUGS.map((locSlug) => site.locations[locSlug]);
  const branchNamesJoined = locationList.map((loc) => loc.shortName).join(" or ");

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Header */}
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            <Tag className="h-3.5 w-3.5" />
            {data.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            {data.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            {data.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {locationList.map((loc, idx) => (
              <Link
                key={loc.slug}
                href={`/menu/${loc.slug}`}
                className={
                  idx === 0
                    ? "inline-flex items-center gap-2 rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
                    : "rounded-full border border-white/20 px-7 py-3.5 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
                }
              >
                {idx === 0 && <UtensilsCrossed className="h-4 w-4" />}
                Order {loc.shortName}
              </Link>
            ))}
            {kind === "drinks" && (
              <Link
                href="/page/drinks-menu"
                className="rounded-full border border-mercury-ui-brand-primary/50 px-6 py-3.5 text-sm font-medium text-mercury-ui-brand-primary transition hover:bg-mercury-ui-brand-primary hover:text-mercury-ui-brand-accessible-over-primary"
              >
                Full Beverages &amp; Sharbats PDF
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Curated Matching Menu Cards */}
      <section className="mx-auto max-w-section-content px-5 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-mercury-ui-tertiary transition hover:border-mercury-ui-brand-primary/50"
            >
              {item.imageUrl ? (
                <div className="aspect-[16/10] w-full overflow-hidden bg-mercury-ui-primary">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#141414] text-mercury-ui-brand-primary/40">
                  <UtensilsCrossed className="h-10 w-10" />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[11px] uppercase tracking-wider text-mercury-ui-brand-primary">
                      {item.category}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {formatPkr(item.pricePkrByLocation[defaultLoc])}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl text-white">
                    {item.name}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mercury-ui-text-secondary">
                    {item.description}
                  </p>
                  {item.dietaryTags && item.dietaryTags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.dietaryTags.map((tag) => (
                        <Link
                          key={tag}
                          href={`/tags/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                          className="rounded-full border border-white/10 bg-mercury-ui-primary px-2.5 py-0.5 text-[11px] text-mercury-ui-text-placeholder hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
                        >
                          {tag}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  {locationList.map((loc, idx) => (
                    <Link
                      key={loc.slug}
                      href={`/menu/${loc.slug}?item=${item.slug}`}
                      className={
                        idx === 0
                          ? "inline-flex items-center gap-1 font-semibold text-mercury-ui-brand-primary hover:underline"
                          : "text-mercury-ui-text-secondary hover:text-mercury-ui-brand-primary"
                      }
                    >
                      {idx === 0 ? (
                        <>
                          Order {loc.shortName}{" "}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>Order {loc.shortName} →</>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* If drinks page, also highlight craft beverage program */}
        {kind === "drinks" && site.pages.beverages.featuredDrinks.length > 0 && (
          <div className="mt-14 rounded-3xl border border-mercury-ui-brand-primary/35 bg-mercury-ui-tertiary p-7 sm:p-9">
            <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              Dine-In Beverage Program
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl text-white">
              Signature House Sharbats, Chai &amp; Zero-Proof Favorites
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {site.pages.beverages.featuredDrinks.map((drink) => (
                <div
                  key={drink.id}
                  className="rounded-2xl border border-white/10 bg-mercury-ui-primary p-4"
                >
                  <p className="text-[11px] uppercase tracking-wider text-mercury-ui-brand-primary">
                    {drink.category}
                  </p>
                  <h3 className="mt-1 font-display text-xl text-white">
                    {drink.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-mercury-ui-text-secondary">
                    {drink.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Customer Review Snippets */}
      <section className="border-t border-white/10 bg-mercury-ui-tertiary/40">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6"
              >
                <div className="flex items-center gap-1 text-mercury-ui-brand-primary">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-mercury-ui-brand-primary text-mercury-ui-brand-primary"
                    />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-mercury-ui-text-secondary">
                  &ldquo;{rev.text}&rdquo;
                </p>
                <p className="mt-3 text-xs font-semibold text-white">
                  {rev.author}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-mercury-ui-brand-primary/40 bg-gradient-to-r from-[#231B12] to-mercury-ui-tertiary p-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl text-white">
                Craving {site.brand.name} tonight?
              </h3>
              <p className="mt-1 text-sm text-mercury-ui-text-secondary">
                Order pickup or delivery from {branchNamesJoined}, or book a
                table.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/menu/${defaultLoc}`}
                className="rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
              >
                Order Online
              </Link>
              <Link
                href="/reservations"
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary"
              >
                Reserve Table
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
