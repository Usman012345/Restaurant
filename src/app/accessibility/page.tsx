import type { Metadata } from "next";
import Link from "next/link";
import { Accessibility, Mail, MapPin, Phone } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  const branchNames = Object.values(site.locations)
    .map((l) => l.shortName)
    .join(" and ");
  return {
    title: `Accessibility Statement | ${site.brand.name}`,
    description: `${site.brand.name} is committed to ensuring digital and physical accessibility for all guests in ${branchNames}, ${TEMPLATE_CONFIG.regional.cityRegionLabel}.`,
  };
}

export default async function AccessibilityPage() {
  const site = await getSiteConfig();
  const locationsList = Object.values(site.locations);
  const branchNames = locationsList.map((l) => l.shortName).join(" and ");
  const defaultLoc =
    site.homepage.ourLocations.defaultLocation ??
    TEMPLATE_CONFIG.regional.defaultLocationSlug;

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 md:py-20">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            <Accessibility className="h-4 w-4" />
            Inclusive Hospitality
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl text-white">
            Accessibility Statement
          </h1>
          <p className="mt-4 text-base text-mercury-ui-text-secondary">
            {site.brand.name} is committed to providing an inclusive,
            accessible dining and digital ordering experience for every guest.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8 space-y-8">
        <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7 sm:p-10 space-y-5 text-sm leading-relaxed text-mercury-ui-text-secondary">
          <h2 className="font-display text-2xl sm:text-3xl text-white">
            Digital Accessibility Commitment
          </h2>
          <p>
            We continually work to align our website and online ordering
            experience with the Web Content Accessibility Guidelines (WCAG) 2.1
            Level AA standards. This includes high-contrast dark surfaces,
            keyboard-navigable controls, descriptive alternative text for dish
            imagery, semantic form labels, and screen-reader-friendly dialogs.
          </p>

          <h2 className="pt-3 font-display text-2xl sm:text-3xl text-white">
            Dining Room Accessibility
          </h2>
          <p>
            Both our {branchNames} restaurants in{" "}
            {TEMPLATE_CONFIG.regional.cityRegionLabel} provide step-free
            accessible entrances, spacious family dining room seating, and
            attentive team members ready to assist guests with menu reading,
            dietary needs, or seating accommodations.
          </p>

          <h2 className="pt-3 font-display text-2xl sm:text-3xl text-white">
            Need Assistance or Want to Share Feedback?
          </h2>
          <p>
            If you encounter any difficulty using our website, placing an
            online order, or accessing our PDF menus, please contact us directly
            so a team member can assist you right away:
          </p>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            {locationsList.map((loc) => (
              <div
                key={loc.slug}
                className="rounded-2xl border border-white/10 bg-mercury-ui-primary p-5 space-y-2"
              >
                <p className="font-display text-xl text-white">
                  {loc.shortName}
                </p>
                <p className="flex items-start gap-2 text-xs text-mercury-ui-text-placeholder">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mercury-ui-brand-primary" />
                  {loc.address}
                </p>
                <p className="flex items-center gap-2 text-xs text-white">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-mercury-ui-brand-primary" />
                  <a
                    href={`tel:${loc.phone.replace(/[^\d+]/g, "")}`}
                    className="hover:text-mercury-ui-brand-primary"
                  >
                    {loc.phone}
                  </a>
                </p>
                {loc.email && (
                  <p className="flex items-center gap-2 text-xs text-white">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-mercury-ui-brand-primary" />
                    <a
                      href={`mailto:${loc.email}`}
                      className="hover:text-mercury-ui-brand-primary"
                    >
                      {loc.email}
                    </a>
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              href={`/menu/${defaultLoc}`}
              className="rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-xs font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
            >
              Order Online
            </Link>
            <Link
              href="/terms#brandTerms"
              className="rounded-full border border-white/20 px-6 py-3 text-xs font-medium text-white transition hover:border-mercury-ui-brand-primary"
            >
              Terms &amp; Privacy
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
