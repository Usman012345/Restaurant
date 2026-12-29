import type { Metadata } from "next";
import { Award, HeartHandshake, Sparkles, Users } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { CareersForm } from "@/components/forms/CareersForm";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  const branchNames = Object.values(site.locations)
    .map((l) => l.shortName)
    .join(" or ");
  return {
    title: `Careers — We're Hiring | ${site.brand.name}`,
    description: `Join the ${site.brand.name} hospitality and culinary team in ${branchNames}, ${TEMPLATE_CONFIG.regional.cityRegionLabel}.`,
  };
}

export default async function CareersPage() {
  const site = await getSiteConfig();
  const branchNames = Object.values(site.locations)
    .map((l) => l.shortName)
    .join(" and ");

  const perks = [
    {
      title: "Family Culture",
      description: `Serving ${TEMPLATE_CONFIG.regional.cityRegionLabel} since ${site.brand.establishedYear}, our front-of-house and kitchen teams work side by side with genuine mehman-nawazi and respect.`,
      icon: HeartHandshake,
    },
    {
      title: "Culinary Craft",
      description:
        "Learn live charcoal BBQ, wood-fired karahi mastery, clay-tandoor baking, and artisanal zero-proof beverage hospitality from seasoned ustads.",
      icon: Award,
    },
    {
      title: "Flexible Scheduling",
      description: `Open 7 days a week with lunch, evening, and weekend shifts available across both ${branchNames}.`,
      icon: Users,
    },
  ];

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      {/* Header */}
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-section-content px-5 py-16 sm:px-8 md:py-24">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            <Sparkles className="h-4 w-4" />
            Careers at {site.brand.name}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl text-white">
            We&apos;re Hiring
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-mercury-ui-text-secondary">
            Passionate about Lahori hospitality, artisanal beverages, or
            traditional Mughlai &amp; karahi cuisine? Apply to join our{" "}
            {branchNames} team.
          </p>
        </div>
      </section>

      {/* Perks */}
      <section className="mx-auto max-w-section-content px-5 pt-14 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {perks.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.title}
                className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mercury-ui-brand-primary/15 text-mercury-ui-brand-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-2xl text-white">
                  {perk.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-mercury-ui-text-secondary">
                  {perk.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Application Form */}
      <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8 md:py-20">
        <CareersForm locations={site.locations} brand={site.brand} />
      </section>
    </main>
  );
}
