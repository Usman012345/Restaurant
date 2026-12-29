import type { Metadata } from "next";
import { AdminPortal } from "@/components/admin/AdminPortal";
import { getSiteConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `${site.brand.name} Admin`,
    description: "Discreet full-control administration portal.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function AdminPage() {
  return <AdminPortal />;
}
