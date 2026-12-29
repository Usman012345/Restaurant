import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocationSlug } from "@/config/site.config";
import { CityLandingView } from "@/components/locations/CityLandingView";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

interface LocationPageProps {
  params: Promise<{ location: string }>;
}

export async function generateMetadata({
  params,
}: LocationPageProps): Promise<Metadata> {
  const { location } = await params;
  const normalized = location.toLowerCase();
  if (!isValidLocationSlug(normalized)) {
    return { title: "Location Not Found" };
  }

  const site = await getSiteConfig();
  const city = site.pages.cityPages[normalized];
  return {
    title: city.seoTitle,
    description: city.seoDescription,
  };
}

export default async function LocationLandingPage({ params }: LocationPageProps) {
  const { location } = await params;
  const normalized = location.toLowerCase();
  if (!isValidLocationSlug(normalized)) {
    notFound();
  }

  const site = await getSiteConfig();
  return <CityLandingView site={site} slug={normalized} />;
}
