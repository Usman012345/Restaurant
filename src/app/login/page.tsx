import type { Metadata } from "next";
import { Award } from "lucide-react";
import { LoginClient } from "@/components/forms/LoginClient";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `Sign In & Rewards | ${site.brand.name}`,
    description: `Sign in with your mobile number to view your ${site.brand.name} Rewards points balance and redeem rewards on online orders.`,
  };
}

export default async function LoginPage() {
  const site = await getSiteConfig();

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-12 text-center sm:px-8 md:py-16">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            <Award className="h-4 w-4" />
            Loyalty &amp; Guest Account
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl text-white">
            {site.brand.name} Rewards
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-mercury-ui-text-secondary">
            {site.homepage.rewardsBanner.body}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-section-content px-5 py-12 sm:px-8 md:py-16">
        <LoginClient
          brand={site.brand}
          settings={site.settings}
          locations={site.locations}
        />
      </section>
    </main>
  );
}
