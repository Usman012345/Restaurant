import React from "react";
import { getSiteConfig } from "@/lib/store";
import { HomePageClient } from "@/components/home/HomePageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const config = await getSiteConfig();
  return <HomePageClient initialConfig={config} />;
}
