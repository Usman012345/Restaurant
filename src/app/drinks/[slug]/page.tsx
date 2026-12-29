import type { Metadata } from "next";
import {
  resolveTaxonomyData,
  TaxonomyLandingView,
} from "@/components/seo/TaxonomyLandingView";
import { getFullStore } from "@/lib/store";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { siteConfig: site, menuConfig: menu } = await getFullStore();
  const data = resolveTaxonomyData("drinks", slug, site, menu);
  return {
    title: `${data.title} | ${site.brand.name}`,
    description: data.description,
  };
}

export default async function DrinksTaxonomyPage({ params }: PageProps) {
  const { slug } = await params;
  const { siteConfig: site, menuConfig: menu } = await getFullStore();
  return <TaxonomyLandingView kind="drinks" slug={slug} site={site} menu={menu} />;
}
