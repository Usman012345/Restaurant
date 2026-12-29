"use client";

import React from "react";
import { useSite } from "@/components/providers/SiteProvider";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedRail } from "@/components/home/FeaturedRail";
import { GallerySection } from "@/components/home/GallerySection";
import { ReviewsCarousel } from "@/components/home/ReviewsCarousel";
import { FaqSection } from "@/components/home/FaqSection";
import { LocationsSection } from "@/components/home/LocationsSection";
import {
  ConnectSection,
  FindYourWaySection,
  FullBleedBanner,
  GoldBanner,
  HighlightsSection,
  PhotoStrip,
  SplitSection,
} from "@/components/home/HomeSections";
import type { SiteConfig } from "@/types/site";

function isSectionVisible(section: object | undefined): boolean {
  if (!section) return false;
  return (section as { visible?: boolean }).visible !== false;
}

export function HomePageClient({
  initialConfig,
}: {
  initialConfig?: SiteConfig;
}) {
  const { config: liveConfig } = useSite();
  const activeConfig = liveConfig ?? initialConfig;

  if (!activeConfig) return null;

  const { homepage, locations } = activeConfig;

  return (
    <div className="bg-mercury-ui-primary text-mercury-ui-text-primary">
      {/* 1. Hero Video Banner */}
      {isSectionVisible(homepage.hero) && (
        <HeroSection config={homepage.hero} />
      )}

      {/* 2. Featured Dishes Horizontal Rail */}
      {isSectionVisible(homepage.featuredRail) && (
        <FeaturedRail config={homepage.featuredRail} />
      )}

      {/* 3. Story Full-Bleed Banner ("Two locations, one timeless experience") */}
      {isSectionVisible(homepage.storyBanner) && (
        <FullBleedBanner config={homepage.storyBanner} align="center" />
      )}

      {/* 4. Signature Dishes Split ("Signature dishes. Classic roots.") */}
      {isSectionVisible(homepage.signatureDishesSplit) && (
        <SplitSection config={homepage.signatureDishesSplit} />
      )}

      {/* 5. Drinks Gold Banner ("Drinks that complete the experience") */}
      {isSectionVisible(homepage.drinksGoldBanner) && (
        <GoldBanner config={homepage.drinksGoldBanner} />
      )}

      {/* 6. Drinks 3-Column Photo Strip */}
      {isSectionVisible(homepage.drinksPhotoStrip) && (
        <PhotoStrip config={homepage.drinksPhotoStrip} />
      )}

      {/* 7. Order Online Split ("Your favorites, just a click away") */}
      {isSectionVisible(homepage.orderOnlineSplit) && (
        <SplitSection config={homepage.orderOnlineSplit} />
      )}

      {/* 8. Around the Table 3x3 Gallery + Lightbox */}
      {isSectionVisible(homepage.aroundTheTableGallery) && (
        <GallerySection config={homepage.aroundTheTableGallery} />
      )}

      {/* 9. Catering Gold Banner */}
      {isSectionVisible(homepage.cateringGoldBanner) && (
        <GoldBanner config={homepage.cateringGoldBanner} />
      )}

      {/* 10. Catering 3-Column Highlights */}
      {isSectionVisible(homepage.cateringHighlights) && (
        <HighlightsSection config={homepage.cateringHighlights} />
      )}

      {/* 11. Reservations Split ("Your table awaits") */}
      {isSectionVisible(homepage.reservationsSplit) && (
        <SplitSection config={homepage.reservationsSplit} />
      )}

      {/* 12. Heritage Full-Bleed Banner ("Rooted in experience") */}
      {isSectionVisible(homepage.heritageBanner) && (
        <FullBleedBanner config={homepage.heritageBanner} align="center" />
      )}

      {/* 13. Find Your Way 2-Address Strip */}
      {isSectionVisible(homepage.findYourWay) && (
        <FindYourWaySection config={homepage.findYourWay} />
      )}

      {/* 14. Guest Reviews Carousel */}
      {isSectionVisible(homepage.reviews) && (
        <ReviewsCarousel config={homepage.reviews} />
      )}

      {/* 15. Rewards Full-Bleed Banner */}
      {isSectionVisible(homepage.rewardsBanner) && (
        <FullBleedBanner config={homepage.rewardsBanner} align="center" />
      )}

      {/* 16. Connect Online Social Cards */}
      {isSectionVisible(homepage.connectOnline) && (
        <ConnectSection config={homepage.connectOnline} />
      )}

      {/* 17. Frequently Asked Questions Accordion */}
      {isSectionVisible(homepage.faq) && <FaqSection config={homepage.faq} />}

      {/* 18. Our Locations Interactive Section */}
      {isSectionVisible(homepage.ourLocations) && (
        <LocationsSection
          config={homepage.ourLocations}
          locations={locations}
        />
      )}
    </div>
  );
}
