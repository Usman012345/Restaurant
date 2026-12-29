import type { Metadata } from "next";
import Link from "next/link";
import { Scale, Shield } from "lucide-react";
import { TEMPLATE_CONFIG } from "@/config/site.config";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: `Terms of Service & Privacy Policy | ${site.brand.name}`,
    description: `Terms of service, online ordering policies, gift card terms, rewards rules, and privacy practices for ${site.brand.name}.`,
  };
}

export default async function TermsPage() {
  const site = await getSiteConfig();
  const locationsList = Object.values(site.locations);
  const primaryLoc = locationsList[0];
  const branchSummary = locationsList
    .map((loc) => `${loc.shortName} (${loc.street})`)
    .join(" and ");
  const phoneSummary = locationsList
    .map((loc) => `${loc.phone} (${loc.shortName})`)
    .join(" / ");
  const branchNames = locationsList.map((loc) => loc.shortName).join(" and ");

  return (
    <main className="min-h-screen bg-mercury-ui-primary text-white">
      <section className="border-b border-white/10 bg-gradient-to-b from-mercury-ui-tertiary to-mercury-ui-primary">
        <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 md:py-20">
          <p className="text-xs uppercase tracking-[0.25em] text-mercury-ui-brand-primary">
            Legal &amp; Policies
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl text-white">
            Terms of Service &amp; Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-mercury-ui-text-placeholder">
            Last updated: January 2026 · {site.footer.copyrightText}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#brandTerms"
              className="inline-flex items-center gap-2 rounded-full border border-mercury-ui-brand-primary/50 bg-mercury-ui-tertiary px-5 py-2 text-xs font-medium text-mercury-ui-brand-primary hover:bg-mercury-ui-brand-primary hover:text-mercury-ui-brand-accessible-over-primary transition"
            >
              <Scale className="h-3.5 w-3.5" />
              Terms of Service
            </a>
            <a
              href="#brandPrivacy"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-mercury-ui-tertiary px-5 py-2 text-xs font-medium text-mercury-ui-text-secondary hover:border-mercury-ui-brand-primary hover:text-white transition"
            >
              <Shield className="h-3.5 w-3.5" />
              Privacy Policy
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 space-y-16">
        {/* #brandTerms */}
        <section
          id="brandTerms"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7 sm:p-10 space-y-6"
        >
          <div className="border-b border-white/10 pb-4">
            <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              Section 1
            </p>
            <h2 className="mt-1 font-display text-3xl text-white">
              Terms of Service
            </h2>
          </div>

          <div className="space-y-5 text-sm leading-relaxed text-mercury-ui-text-secondary">
            <div>
              <h3 className="font-semibold text-white">
                1. Acceptance of Terms
              </h3>
              <p className="mt-1.5">
                By accessing or using the {site.brand.name} website, online
                ordering portal, digital gift card storefront, reservation
                system, or loyalty rewards program, you agree to be bound by
                these Terms of Service and all applicable laws of{" "}
                {TEMPLATE_CONFIG.regional.countryName}.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                2. Online Ordering, PKR Pricing &amp; Availability
              </h3>
              <p className="mt-1.5">
                All menu prices are listed in Pakistani Rupees (PKR /{" "}
                {TEMPLATE_CONFIG.currency.symbol}). Menu items, modifiers,
                applicable GST/PRA taxes, delivery fees, and estimated prep
                times may vary between our {branchSummary} locations. Final
                totals are displayed prior to checkout confirmation. We reserve
                the right to pause online ordering during peak kitchen volume or
                modify menu availability without prior notice.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                3. Food Allergies, Halal Standards &amp; Spice Customization
              </h3>
              <p className="mt-1.5">
                All meats prepared in our kitchens are 100% Zabiha Halal. While
                we offer vegetarian, vegan, and gluten-free items, our kitchen
                handles dairy, tree nuts, sesame, wheat, and shellfish. Guests
                with severe allergies should contact the fulfilling branch
                directly ({phoneSummary}) before placing an order.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                4. Digital Gift Cards &amp; Rewards
              </h3>
              <p className="mt-1.5">
                {site.brand.name} digital gift cards carry no expiry dates or
                dormancy fees and are redeemable toward eligible food and
                beverage purchases at both our {branchNames} locations. Gift
                card purchases are non-refundable except where required by law.{" "}
                {site.brand.name} Rewards points have no cash value and certain
                items such as Family Platters may not be eligible for points
                accrual.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                5. Reservations &amp; Catering Inquiries
              </h3>
              <p className="mt-1.5">
                Submitted reservation requests are subject to dining room
                availability; large parties may require phone confirmation.
                Catering inquiries represent quote requests and are finalized
                only upon written confirmation and deposit with our catering
                coordinator.
              </p>
            </div>
          </div>
        </section>

        {/* #brandPrivacy */}
        <section
          id="brandPrivacy"
          className="scroll-mt-24 rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-7 sm:p-10 space-y-6"
        >
          <div className="border-b border-white/10 pb-4">
            <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              Section 2
            </p>
            <h2 className="mt-1 font-display text-3xl text-white">
              Privacy Policy
            </h2>
          </div>

          <div className="space-y-5 text-sm leading-relaxed text-mercury-ui-text-secondary">
            <div>
              <h3 className="font-semibold text-white">
                1. Information We Collect
              </h3>
              <p className="mt-1.5">
                When you place an order, reserve a table, submit a catering or
                careers inquiry, purchase a gift card, or sign in to{" "}
                {site.brand.name} Rewards, we collect the contact details you
                provide — such as your name, email address, mobile phone number,
                delivery address, and order preferences.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                2. How We Use Your Information
              </h3>
              <p className="mt-1.5">
                We use your information strictly to fulfill restaurant orders,
                send one-time verification codes for Rewards sign-in, confirm
                table reservations, deliver digital gift cards, respond to
                catering or employment inquiries, and improve guest hospitality.
                We do not sell your personal information to third parties.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                3. Cookies &amp; Session Storage
              </h3>
              <p className="mt-1.5">
                Essential cookies and local browser storage are used to preserve
                your shopping cart, selected branch, and Rewards sign-in
                session.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white">
                4. Contact &amp; Data Requests
              </h3>
              <p className="mt-1.5">
                To request updates or deletion of your contact or Rewards
                information, please reach out to{" "}
                {primaryLoc?.email || TEMPLATE_CONFIG.regional.contactEmail} or
                call {phoneSummary}. See also our{" "}
                <Link
                  href="/accessibility"
                  className="text-mercury-ui-brand-primary underline"
                >
                  Accessibility Statement
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
