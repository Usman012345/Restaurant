import { TEMPLATE_CONFIG } from "@/config/site.config";
import type { DayHours, LocationSchedule, SiteConfig } from "@/types/site";

const STORE_HOURS: DayHours[] = [
  { day: "Sunday", closed: false, openTime: "12:30 PM", closeTime: "12:30 AM", displayText: "12:30 PM - 12:30 AM" },
  { day: "Monday", closed: false, openTime: "12:30 PM", closeTime: "12:30 AM", displayText: "12:30 PM - 12:30 AM" },
  { day: "Tuesday", closed: false, openTime: "12:30 PM", closeTime: "12:30 AM", displayText: "12:30 PM - 12:30 AM" },
  { day: "Wednesday", closed: false, openTime: "12:30 PM", closeTime: "12:30 AM", displayText: "12:30 PM - 12:30 AM" },
  { day: "Thursday", closed: false, openTime: "12:30 PM", closeTime: "12:30 AM", displayText: "12:30 PM - 12:30 AM" },
  { day: "Friday", closed: false, openTime: "1:30 PM", closeTime: "1:00 AM", displayText: "1:30 PM - 1:00 AM" },
  { day: "Saturday", closed: false, openTime: "12:30 PM", closeTime: "1:00 AM", displayText: "12:30 PM - 1:00 AM" },
];

const ONLINE_ORDERING_HOURS: DayHours[] = [
  { day: "Sunday", closed: false, openTime: "12:30 PM", closeTime: "11:45 PM", displayText: "12:30 PM - 11:45 PM" },
  { day: "Monday", closed: false, openTime: "12:30 PM", closeTime: "11:45 PM", displayText: "12:30 PM - 11:45 PM" },
  { day: "Tuesday", closed: false, openTime: "12:30 PM", closeTime: "11:45 PM", displayText: "12:30 PM - 11:45 PM" },
  { day: "Wednesday", closed: false, openTime: "12:30 PM", closeTime: "11:45 PM", displayText: "12:30 PM - 11:45 PM" },
  { day: "Thursday", closed: false, openTime: "12:30 PM", closeTime: "11:45 PM", displayText: "12:30 PM - 11:45 PM" },
  { day: "Friday", closed: false, openTime: "1:30 PM", closeTime: "11:45 PM", displayText: "1:30 PM - 11:45 PM" },
  { day: "Saturday", closed: false, openTime: "12:30 PM", closeTime: "11:45 PM", displayText: "12:30 PM - 11:45 PM" },
];

const SHARED_SCHEDULE: LocationSchedule = {
  store: STORE_HOURS,
  pickup: ONLINE_ORDERING_HOURS,
  delivery: ONLINE_ORDERING_HOURS,
};

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brand: {
    name: "Shahi Darbar",
    seoTitle: "Shahi Darbar | Authentic Lahori Mughlai & Karahi Dining",
    seoDescription:
      "Charcoal-fired Lahori Mughlai & Karahi heritage in Lahore since 1998. Enjoy sizzling Mutton Karahi, live charcoal BBQ, clay-pot Biryani, and zero-proof sharbats in Gulberg III and DHA Phase 5.",
    whiteLogoUrl: "/images/logo-white.svg",
    goldLogoUrl: "/images/logo-gold.svg",
    faviconUrl: "/images/favicon.svg",
    establishedYear: 1998,
  },

  theme: {
    brandPrimary: "#D49653",
    brandLight: "#EDA85C",
    brandDark: "#BA8449",
    brandAccessibleOverPrimary: "#1A1A1A",
    bgPrimary: "#0D0D0D",
    bgTertiary: "#1A1A1A",
    bgSecondary: "#4D4D4D",
    bgOverlay: "#373737",
    bgBlurDark: "#1E1F20",
    textPrimary: "#FFFFFF",
    textSecondary: "#D6D6D6",
    textPlaceholder: "#AAAAAA",
    borderInput: "#707070",
    borderInputFocused: "#D6D6D6",
    successColor: "#39C769",
    warningColor: "#FFA166",
    dangerColor: "#FF4750",
    infoColor: "#81B3F9",
  },

  announcement: {
    enabled: false,
    text: "Earn points on every online order with Shahi Darbar Rewards — use code SHAHI10 for 10% off.",
    ctaLabel: "Join now",
    ctaHref: "/login",
  },

  header: {
    navLinks: [
      { id: "menu", label: "Menu", href: "/menu/gulberg" },
      { id: "dine-in-menu", label: "Dine-In Menu", href: "/page/pdf-menus" },
      { id: "catering", label: "Catering", href: "/page/catering" },
      { id: "reservations", label: "Reservations", href: "/reservations" },
      { id: "our-story", label: "Our Story", href: "/story" },
      {
        id: "more",
        label: "More",
        href: "#",
        children: [
          { id: "our-locations", label: "Our Locations", href: "/page/our-locations" },
          { id: "beverages", label: "Beverages & Chai", href: "/page/beverages" },
          {
            id: "press-recognition",
            label: "Press & Recognition",
            href: "/page/press-recognition",
          },
          { id: "gift-cards", label: "Gift Cards", href: "/gift-cards" },
          { id: "careers", label: "We're Hiring", href: "/careers" },
        ],
      },
    ],
    signInLabel: "Sign in",
    signInHref: "/login",
    orderCtaLabel: "Order online",
    orderCtaHref: "/menu/gulberg?dialogState=orderDetails",
  },

  footer: {
    qrCodeUrl: "/images/app-qr.svg",
    appStoreUrl: "/menu/gulberg",
    googlePlayUrl: "/menu/dha",
    appHeadline: "Order faster with Shahi Darbar",
    appDescription:
      "Scan to jump straight into our live Gulberg & DHA ordering menu and earn Rewards on every feast.",
    socialLinks: {
      instagram: "https://instagram.com/shahidarbar.lhr",
      facebook: "https://facebook.com/shahidarbar.lhr",
    },
    foodLinks: [
      { label: "Lahori Karahi", href: "/food/karahi" },
      { label: "Charcoal BBQ", href: "/food/bbq" },
      { label: "Dum Biryani", href: "/food/biryani" },
      { label: "Nalli Nihari", href: "/food/nihari" },
      { label: "Tandoori Naan", href: "/food/tandoori" },
      { label: "Family Platters", href: "/food/platters" },
      { label: "Vegetarian & Daal", href: "/food/vegetarian" },
      { label: "Mithai & Desserts", href: "/food/mithai" },
    ],
    drinksLinks: [
      { label: "Lassi & Sharbat", href: "/drinks/lassi-sharbat" },
      { label: "Karak & Kashmiri Chai", href: "/drinks/chai-kahwa" },
      { label: "Zero-Proof Coolers", href: "/drinks/drinks" },
    ],
    legalLinks: [
      { label: "Terms of Service", href: "/terms#brandTerms" },
      { label: "Privacy Policy", href: "/terms#brandPrivacy" },
      { label: "Accessibility", href: "/accessibility" },
    ],
    copyrightText: "© 2026 Shahi Darbar Hospitality (Pvt.) Ltd. All rights reserved.",
    poweredByText: "Crafted for Hospitality",
    poweredByUrl: "/story",
  },

  homepage: {
    hero: {
      title: "Royal Lahori Mughlai & Karahi",
      subtitle: "Charcoal-fired heritage in Lahore since 1998",
      ctaLabel: "Order online",
      ctaHref: "/menu/gulberg",
      videoWebmUrl: "",
      videoMp4Url: "",
      posterUrl: "/images/hero-poster.svg",
    },

    featuredRail: {
      heading: "Featured dishes",
      ctaLabel: "View full menu",
      ctaHref: "/menu/gulberg",
      items: [
        {
          id: "feat-1",
          name: "Chicken Makhani Handi",
          href: "/menu/gulberg?item=chicken-makhani-handi",
          imageUrl: "/images/menu/karahi.svg",
          menuItemId: "chicken-makhani-handi",
        },
        {
          id: "feat-2",
          name: "Lahori Mutton Karahi (Half)",
          href: "/menu/gulberg?item=lahori-mutton-karahi",
          imageUrl: "/images/menu/karahi.svg",
          menuItemId: "lahori-mutton-karahi",
        },
        {
          id: "feat-3",
          name: "Chicken Malai Boti",
          href: "/menu/gulberg?item=chicken-malai-boti",
          imageUrl: "/images/menu/bbq.svg",
          menuItemId: "chicken-malai-boti",
        },
        {
          id: "feat-4",
          name: "Roghani Naan",
          href: "/menu/gulberg?item=roghani-naan",
          imageUrl: "/images/menu/breads.svg",
          menuItemId: "roghani-naan",
        },
        {
          id: "feat-5",
          name: "Chinioti Mutton Kunna",
          href: "/menu/gulberg?item=shahi-mutton-kunna",
          imageUrl: "/images/menu/nihari.svg",
          menuItemId: "shahi-mutton-kunna",
        },
        {
          id: "feat-6",
          name: "Chicken Dum Biryani",
          href: "/menu/gulberg?item=chicken-dum-biryani",
          imageUrl: "/images/menu/biryani.svg",
          menuItemId: "chicken-dum-biryani",
        },
        {
          id: "feat-7",
          name: "Gola & Seekh Kabab",
          href: "/menu/gulberg?item=beef-seekh-kabab",
          imageUrl: "/images/menu/bbq.svg",
          menuItemId: "beef-seekh-kabab",
        },
        {
          id: "feat-8",
          name: "Peshawari Chapli Kabab",
          href: "/menu/gulberg?item=peshawari-chapli-kabab",
          imageUrl: "/images/menu/bbq.svg",
          menuItemId: "peshawari-chapli-kabab",
        },
        {
          id: "feat-9",
          name: "Lahori Family Dastarkhwan",
          href: "/menu/gulberg?item=lahori-family-dastarkhwan",
          imageUrl: "/images/menu/platters.svg",
          menuItemId: "lahori-family-dastarkhwan",
        },
        {
          id: "feat-10",
          name: "Shahi Tukray",
          href: "/menu/gulberg?item=shahi-tukray",
          imageUrl: "/images/menu/desserts.svg",
          menuItemId: "shahi-tukray",
        },
      ],
    },

    storyBanner: {
      id: "story-banner",
      heading: "Two Lahori landmarks, one royal table",
      body: "From our flagship dining hall on MM Alam Road in Gulberg III to our spacious sanctuary in DHA Phase 5, every karahi, charcoal skewer, and clay-oven naan honors decades of Lahori culinary mastery.",
      ctaLabel: "Read our story",
      ctaHref: "/story",
      imageUrl: "/images/banners/dining-room.svg",
      imageAlt: "Warm Mughal-inspired dining hall at Shahi Darbar Lahore",
    },

    signatureDishesSplit: {
      id: "signature-dishes",
      heading: "Wood-fired karahis. Heirloom recipes.",
      body: "Every cut is 100% Zabiha Halal, marinated overnight in stone-ground whole spices and cooked to order over roaring charcoal and iron woks. Pair our Lahori Mutton Karahi and Slow-Simmered Nalli Nihari with freshly blistered Roghani Naan straight from the tandoor.",
      ctaLabel: "Explore the menu",
      ctaHref: "/menu/gulberg",
      imageUrl: "/images/menu/karahi.svg",
      imageAlt: "Sizzling Lahori Mutton Karahi garnished with ginger juliennes and coriander",
      imagePosition: "right",
    },

    drinksGoldBanner: {
      id: "drinks-gold",
      heading: "Artisanal sharbats, lassi & karak chai",
      body: "Our 100% zero-proof craft beverage bar celebrates iconic Pakistani flavors — from hand-churned Pede Wali Lassi and Multani Chaunsa Mango Lassi to Lahori Mint Margaritas and slow-simmered Kashmiri Gulabi Chai.",
      ctaLabel: "Explore beverages",
      ctaHref: "/page/beverages",
    },

    drinksPhotoStrip: {
      id: "drinks-strip",
      images: [
        { url: "/images/menu/drinks.svg", alt: "Chilled Chaunsa Mango Lassi and Sweet Lassi" },
        { url: "/images/menu/coolers.svg", alt: "Lahori Mint Margarita and Rose Falsa Cooler" },
        { url: "/images/menu/drinks.svg", alt: "Steaming Kashmiri Gulabi Chai with pistachios" },
      ],
    },

    orderOnlineSplit: {
      id: "order-online",
      heading: "Fresh from the tandoor to your door",
      body: "Order directly from our Gulberg III or DHA Phase 5 kitchens for hot curbside pickup or doorstep delivery across Lahore. Customize spice levels, add extra naans, or start a shared group order for the whole office.",
      ctaLabel: "Order online",
      ctaHref: "/menu/gulberg",
      imageUrl: "/images/menu/platters.svg",
      imageAlt: "Lahori Family Dastarkhwan feast prepared for delivery and takeaway",
      imagePosition: "left",
    },

    aroundTheTableGallery: {
      heading: "Around the dastarkhwan",
      photos: [
        { id: "gal-1", url: "/images/menu/karahi.svg", alt: "Lahori Mutton Karahi in hammered copper" },
        { id: "gal-2", url: "/images/menu/bbq.svg", alt: "Charcoal-grilled Chicken Malai Boti and Seekh Kabab" },
        { id: "gal-3", url: "/images/menu/biryani.svg", alt: "Saffron Chicken Dum Biryani sealed in clay pot" },
        { id: "gal-4", url: "/images/menu/nihari.svg", alt: "Slow-simmered Nalli Nihari with ginger and lime" },
        { id: "gal-5", url: "/images/menu/breads.svg", alt: "Freshly baked Roghani and Garlic Kalonji Naan" },
        { id: "gal-6", url: "/images/menu/starters.svg", alt: "Anarkali Papri Chaat and Lahori Aloo Samosas" },
        { id: "gal-7", url: "/images/menu/daal.svg", alt: "24-Hour Daal Makhani with desi ghee tadka" },
        { id: "gal-8", url: "/images/menu/desserts.svg", alt: "Shahi Tukray with silver leaf and pistachios" },
        { id: "gal-9", url: "/images/menu/drinks.svg", alt: "Kashmiri Gulabi Chai and Zafrani Badam Sharbat" },
      ],
    },

    cateringGoldBanner: {
      id: "catering-gold",
      heading: "Dastarkhwan catering for every gathering",
      body: "Whether you are hosting an intimate nikah dinner, a 300-guest walima banquet, or an executive luncheon in Lahore, our catering brigade brings live tandoors, charcoal grills, and royal presentation straight to your venue.",
      ctaLabel: "Request catering quote",
      ctaHref: "/page/catering",
    },

    cateringHighlights: {
      heading: "Why Lahore hosts choose Shahi Darbar",
      cards: [
        {
          id: "cat-hl-1",
          title: "Mehndi & Walima Banquets",
          description:
            "Copper chafing displays, custom regional menus, and traditional mithai counters crafted for unforgettable wedding hospitality.",
          imageUrl: "/images/banners/catering.svg",
          imageAlt: "Grand wedding banquet buffet display",
        },
        {
          id: "cat-hl-2",
          title: "Corporate & Diplomatic Luncheons",
          description:
            "Punctual setup, refined plated or buffet service, and balanced vegetarian and BBQ selections for boardrooms and summits.",
          imageUrl: "/images/banners/dining-room.svg",
          imageAlt: "Refined corporate hospitality setup",
        },
        {
          id: "cat-hl-3",
          title: "Live Tandoor & BBQ Stations",
          description:
            "Master ustads firing fresh Roghani Naan, Seekh Kabab, and Malai Boti live over glowing acacia charcoal at your event.",
          imageUrl: "/images/menu/bbq.svg",
          imageAlt: "Live charcoal BBQ grill station",
        },
      ],
    },

    reservationsSplit: {
      id: "reservations",
      heading: "Reserve your evening at Shahi Darbar",
      body: "Step beneath warm brass lanterns into our intimate family dining halls in Gulberg III or DHA Phase 5. Book a table online in seconds for candlelit dinners, family celebrations, or weekend feasts.",
      ctaLabel: "Reserve a table",
      ctaHref: "/reservations",
      imageUrl: "/images/banners/gulberg-branch.svg",
      imageAlt: "Candlelit brass table setting at Shahi Darbar Lahore",
      imagePosition: "right",
    },

    heritageBanner: {
      id: "heritage-banner",
      heading: "Crafted in Lahore since 1998",
      body: "For nearly three decades, our family kitchen has preserved slow-simmered Mughlai gravies, hand-pounded masalas, and unhurried Lahori mehman-nawazi — welcoming generations around the same royal table.",
      ctaLabel: "Discover our heritage",
      ctaHref: "/story",
      imageUrl: "/images/banners/heritage.svg",
      imageAlt: "Heirloom whole spices, saffron, and brass cookware",
    },

    findYourWay: {
      heading: "Visit Shahi Darbar in Lahore",
      addresses: [
        {
          locationSlug: "gulberg",
          label: "Gulberg III · MM Alam Road",
          address: "14-B MM Alam Road, Block C2, Gulberg III, Lahore 54660",
          href: "/gulberg",
        },
        {
          locationSlug: "dha",
          label: "DHA Phase 5 · Sector CCA",
          address: "Plot 42, Sector CCA, DHA Phase 5, Lahore 54792",
          href: "/dha",
        },
      ],
    },

    reviews: {
      heading: "Words from our guests",
      reviews: [
        {
          id: "rev-1",
          author: "Hamza R.",
          rating: 5,
          text: "Easily the finest Lahori Mutton Karahi on MM Alam Road. The meat falls off the bone, the ginger and black pepper balance is spot-on, and the Roghani Naan arrives piping hot.",
          locationSlug: "gulberg",
          dateLabel: "Gulberg III Guest",
        },
        {
          id: "rev-2",
          author: "Ayesha K.",
          rating: 5,
          text: "We hosted our parents' anniversary dinner at the DHA Phase 5 dining room. From the Chicken Malai Boti to the Kashmiri Gulabi Chai and Shahi Tukray, the hospitality felt truly royal.",
          locationSlug: "dha",
          dateLabel: "DHA Phase 5 Guest",
        },
        {
          id: "rev-3",
          author: "Usman T.",
          rating: 5,
          text: "Ordered the Lahori Family Dastarkhwan online for a weekend gathering. Delivery arrived in 35 minutes, sealed hot, with generous portions and fresh podina raita.",
          locationSlug: "gulberg",
          dateLabel: "Online Ordering Guest",
        },
        {
          id: "rev-4",
          author: "Zainab M.",
          rating: 5,
          text: "Their Chinioti Mutton Kunna and 24-Hour Daal Makhani taste like an old-city heirloom recipe elevated for fine dining. Our go-to spot in DHA every Friday evening.",
          locationSlug: "dha",
          dateLabel: "DHA Phase 5 Guest",
        },
      ],
    },

    rewardsBanner: {
      id: "rewards-banner",
      heading: "Shahi Darbar Rewards",
      body: "Earn 10 points for every Rs. 100 spent online and redeem points directly at checkout (1 point = Rs. 1) toward your favorite karahis, BBQ platters, and desserts.",
      ctaLabel: "Join Rewards",
      ctaHref: "/login",
      imageUrl: "/images/banners/rewards.svg",
      imageAlt: "Shahi Darbar Rewards royal gold dining experience",
    },

    connectOnline: {
      heading: "Connect with us",
      cards: [
        {
          id: "soc-ig",
          platform: "instagram",
          label: "Instagram",
          handle: "@shahidarbar.lhr",
          href: "https://instagram.com/shahidarbar.lhr",
        },
        {
          id: "soc-fb",
          platform: "facebook",
          label: "Facebook",
          handle: "Shahi Darbar Lahore",
          href: "https://facebook.com/shahidarbar.lhr",
        },
      ],
    },

    faq: {
      heading: "Frequently asked questions",
      items: [
        {
          id: "faq-1",
          question: "What are your dining room and online ordering hours in Lahore?",
          plainAnswer:
            "Both our Gulberg III (MM Alam Road) and DHA Phase 5 branches are open 7 days a week from 12:30 PM to 12:30 AM (Fridays open at 1:30 PM after Jummah through 1:00 AM). Online pickup and delivery orders are accepted daily until 11:45 PM PKT.",
          answerHtml:
            'Both our <a href="/gulberg">Gulberg III (MM Alam Road)</a> and <a href="/dha">DHA Phase 5</a> branches are open 7 days a week from 12:30 PM to 12:30 AM (Fridays open at 1:30 PM after Jummah through 1:00 AM). Online pickup and delivery orders are accepted daily until 11:45 PM PKT.',
        },
        {
          id: "faq-2",
          question: "Is all meat served at Shahi Darbar 100% Zabiha Halal?",
          plainAnswer:
            "Yes. Every cut of mutton, beef, and chicken prepared in our kitchens is 100% hand-slaughtered Zabiha Halal sourced daily from certified local suppliers, and our beverage program is strictly 100% zero-proof.",
          answerHtml:
            'Yes. Every cut of mutton, beef, and chicken prepared in our kitchens is 100% hand-slaughtered Zabiha Halal sourced daily from certified local suppliers, and our <a href="/page/beverages">beverage program</a> is strictly 100% zero-proof.',
        },
        {
          id: "faq-3",
          question: "Can I customize spice levels and accommodate vegetarian guests?",
          plainAnswer:
            "Absolutely. All karahis, handis, biryanis, and BBQ dishes can be tailored from Mild (Kids Friendly) to Lahori Medium, Desi Spicy, or Extra Mirch & Ginger. We also feature a dedicated Sabzi & Daal section including 24-Hour Daal Makhani, Palak Paneer, and Anarkali Papri Chaat.",
          answerHtml:
            'Absolutely. All karahis, handis, biryanis, and BBQ dishes can be tailored from Mild to Lahori Medium, Desi Spicy, or Extra Mirch & Ginger. We also feature a dedicated <a href="/food/vegetarian">Sabzi & Daal menu</a> for vegetarian guests.',
        },
        {
          id: "faq-4",
          question: "How do online delivery, reservations, and Shahi Darbar Rewards work?",
          plainAnswer:
            "You can order online directly from Gulberg III or DHA Phase 5 with a Rs. 1,500 minimum for delivery (Rs. 250 flat delivery fee) or zero minimum for pickup. Sign in with your mobile number to earn 10 points per Rs. 100 spent and redeem points directly at checkout.",
          answerHtml:
            'Order online directly from <a href="/menu/gulberg">Gulberg III</a> or <a href="/menu/dha">DHA Phase 5</a> with a Rs. 1,500 delivery minimum (Rs. 250 flat fee) or no minimum for pickup. <a href="/login">Sign in with your mobile number</a> to earn 10 points per Rs. 100 spent and redeem directly at checkout.',
        },
      ],
    },

    ourLocations: {
      heading: "Our Lahore locations",
      defaultLocation: "gulberg",
    },
  },

  locations: {
    gulberg: {
      slug: "gulberg",
      name: "Shahi Darbar — Gulberg III",
      shortName: "Gulberg",
      address: "14-B MM Alam Road, Block C2, Gulberg III, Lahore 54660",
      street: "14-B MM Alam Road, Block C2",
      cityStateZip: "Gulberg III, Lahore 54660",
      phone: "+92 42 3575 0198",
      altPhone: "+92 300 5550198",
      email: TEMPLATE_CONFIG.regional.contactEmail,
      lat: 31.5117,
      lon: 74.351,
      staticMapUrl: "/images/maps/gulberg.svg",
      googleMapsSearchUrl:
        "https://www.google.com/maps/search/?api=1&query=MM+Alam+Road+Gulberg+III+Lahore",
      directionsUrl:
        "https://www.google.com/maps/dir/?api=1&destination=31.5117,74.3510",
      cidUrl:
        "https://www.google.com/maps/search/?api=1&query=31.5117,74.3510",
      photoUrl: "/images/banners/gulberg-branch.svg",
      orderingEnabled: true,
      reservationsEnabled: true,
      estimatedPrepMinutes: 30,
      deliveryRadiusKm: 10,
      hours: SHARED_SCHEDULE,
    },
    dha: {
      slug: "dha",
      name: "Shahi Darbar — DHA Phase 5",
      shortName: "DHA Phase 5",
      address: "Plot 42, Sector CCA, DHA Phase 5, Lahore 54792",
      street: "Plot 42, Sector CCA",
      cityStateZip: "DHA Phase 5, Lahore 54792",
      phone: "+92 42 3718 0240",
      altPhone: "+92 300 5550240",
      email: TEMPLATE_CONFIG.regional.contactEmail,
      lat: 31.4622,
      lon: 74.4103,
      staticMapUrl: "/images/maps/dha.svg",
      googleMapsSearchUrl:
        "https://www.google.com/maps/search/?api=1&query=Sector+CCA+DHA+Phase+5+Lahore",
      directionsUrl:
        "https://www.google.com/maps/dir/?api=1&destination=31.4622,74.4103",
      cidUrl:
        "https://www.google.com/maps/search/?api=1&query=31.4622,74.4103",
      photoUrl: "/images/banners/dha-branch.svg",
      orderingEnabled: true,
      reservationsEnabled: true,
      estimatedPrepMinutes: 30,
      deliveryRadiusKm: 12,
      hours: SHARED_SCHEDULE,
    },
  },

  pages: {
    story: {
      title: "Our Story",
      subtitle:
        "From a single charcoal pit and brass handi in 1998 to two landmark Lahori dining rooms on MM Alam Road and DHA Phase 5.",
      heroImageUrl: "/images/banners/dining-room.svg",
      chapters: [
        {
          id: "ch-1",
          roman: "I",
          title: "The First Charcoal Hearth",
          body: "When Shahi Darbar first lit its clay tandoor in Lahore in 1998, our promise was simple: never rush a gravy, never compromise on pure desi ghee, and greet every guest as family. Neighborhood evenings quickly turned into multi-generational traditions around sizzling iron karahis.",
          imageUrl: "/images/banners/heritage.svg",
          imageAlt: "Traditional whole spices and brass cookware",
        },
        {
          id: "ch-2",
          roman: "II",
          title: "Masters of Karahi & Mughlai Craft",
          body: "Our kitchen pairs the fierce wok heat of old-city Lahori karahis with the unhurried patience of royal Mughlai kitchens — simmering Nalli Nihari and 24-Hour Daal Makhani overnight while grilling Malai Boti and Seekh Kabab over glowing acacia embers.",
          imageUrl: "/images/menu/karahi.svg",
          imageAlt: "Wok-seared Lahori Mutton Karahi",
        },
        {
          id: "ch-3",
          roman: "III",
          title: "Gulberg III & DHA Phase 5",
          body: "Today, our flagship on MM Alam Road and our spacious family sanctuary in DHA Phase 5 carry that same hearth forward — uniting hand-carved Mughal archways, warm brass lighting, and effortless modern online ordering across Lahore.",
          imageUrl: "/images/banners/dha-branch.svg",
          imageAlt: "Shahi Darbar DHA Phase 5 dining room",
        },
      ],
      quote: {
        text: "A true Lahori dastarkhwan is measured not only by the aroma of saffron and charcoal, but by how warmly every guest is remembered.",
        author: "Ustad Tariq Mahmood",
        role: "Founder & Culinary Director, Shahi Darbar Lahore",
      },
      philosophyHeading: "Our Culinary Pillars",
      philosophyItems: [
        {
          id: "phil-1",
          title: "100% Zabiha Halal",
          description:
            "Fresh daily cuts inspected every morning and marinated overnight in house-pounded spices.",
        },
        {
          id: "phil-2",
          title: "Live Clay Tandoor",
          description:
            "Every Roghani Naan, Khamiri Roti, and Qeema Naan is hand-stretched and blistered to order.",
        },
        {
          id: "phil-3",
          title: "Heirloom Slow-Cooking",
          description:
            "Nalli Nihari, Chinioti Kunna, and Daal Makhani are simmered for hours for velvety depth.",
        },
        {
          id: "phil-4",
          title: "Lahori Mehman-Nawazi",
          description:
            "Gracious table service, thoughtful family halls, and prompt doorstep delivery across Lahore.",
        },
      ],
    },

    catering: {
      heroTitle: "Dastarkhwan Event Catering",
      heroSubtitle:
        "Full-service Lahori Mughlai, Karahi & live charcoal BBQ catering for weddings, corporate summits, and family celebrations across Lahore.",
      heroImageUrl: "/images/banners/catering.svg",
      introHeading: "Royal hospitality brought to your venue",
      introBody:
        "From 20-guest executive boardrooms in Gulberg to 500-guest walima banquets in DHA and Cantt, our dedicated catering chefs coordinate custom menus, hammered-copper buffet service, and live tandoor stations.",
      serviceCards: [
        {
          id: "cat-srv-1",
          title: "Drop-Off Feasts",
          description:
            "Insulated hot chafing trays with serving utensils, chutneys, raita, and freshly baked naans.",
        },
        {
          id: "cat-srv-2",
          title: "Full Buffet Service",
          description:
            "Uniformed hospitality captains, brass chafing displays, and seamless replenishment throughout your event.",
        },
        {
          id: "cat-srv-3",
          title: "Live BBQ & Tandoor",
          description:
            "On-site charcoal sigris and clay tandoors serving sizzling kababs and blistered naans hot off the fire.",
        },
        {
          id: "cat-srv-4",
          title: "Custom Tasting Menus",
          description:
            "Tailored spice profiles, regional specialties, and traditional mithai & Kashmiri chai finales.",
        },
      ],
      highlightCards: [
        {
          id: "cat-page-hl-1",
          title: "Mehndi & Walima Banquets",
          description:
            "Royal Mughlai spreads with Mutton Kunna, Matka Biryani, live BBQ, and Shahi Tukray counters.",
          imageUrl: "/images/banners/catering.svg",
          imageAlt: "Wedding catering banquet table",
        },
        {
          id: "cat-page-hl-2",
          title: "Corporate Hospitality",
          description:
            "Reliable, punctual setups for leadership luncheons, diplomatic receptions, and annual dinners.",
          imageUrl: "/images/banners/dining-room.svg",
          imageAlt: "Corporate dining presentation",
        },
        {
          id: "cat-page-hl-3",
          title: "Private Home Dastarkhwan",
          description:
            "Celebrate Eid, birthdays, and family milestones effortlessly with curated platters delivered hot.",
          imageUrl: "/images/menu/platters.svg",
          imageAlt: "Family feast platters",
        },
      ],
      extraImages: [
        { url: "/images/menu/karahi.svg", alt: "Signature Lahori Karahi catering tray" },
        { url: "/images/menu/bbq.svg", alt: "Charcoal BBQ platter for events" },
      ],
      guestOptions: ["15-30", "30-60", "60-120", "120-250", "250+"],
      fulfillmentOptions: ["Delivery", "Pickup"],
    },

    beverages: {
      title: "Beverages, Lassi & Chai",
      subtitle:
        "100% zero-proof craft sharbats, hand-churned Lahori lassi, botanical coolers, and slow-simmered Kashmiri chai.",
      intro:
        "Designed to cool the warmth of charcoal-grilled BBQ and complement rich Mughlai gravies, our strictly non-alcoholic beverage program highlights seasonal Pakistani fruits, Damascus rose, fresh garden mint, and green cardamom.",
      featuredDrinks: [
        {
          id: "bev-1",
          name: "Lahori Pede Wali Sweet Lassi",
          description:
            "Thick, hand-churned chilled yogurt lassi crowned with clotted malai cream and rosewater.",
          category: "Lassi & Sharbat",
        },
        {
          id: "bev-2",
          name: "Chaunsa Mango Lassi",
          description:
            "Silky yogurt blended with sweet Multani Chaunsa mango puree and crushed green cardamom.",
          category: "Lassi & Sharbat",
        },
        {
          id: "bev-3",
          name: "Lahori Mint Margarita",
          description:
            "Garden mint, fresh lime juice, kala namak, and sparkling soda blended crisp over crushed ice.",
          category: "Zero Proof",
        },
        {
          id: "bev-4",
          name: "Kashmiri Gulabi Chai",
          description:
            "Velvety rose-tinted green tea slow-whisked with star anise, cardamom, almonds, and pistachios.",
          category: "Chai & Kahwa",
        },
      ],
      images: [
        { url: "/images/menu/drinks.svg", alt: "Hand-churned Sweet and Chaunsa Mango Lassi" },
        { url: "/images/menu/coolers.svg", alt: "Lahori Mint Margarita and Rose Falsa Cooler" },
        { url: "/images/menu/drinks.svg", alt: "Kashmiri Gulabi Chai garnished with pistachios" },
        { url: "/images/menu/coolers.svg", alt: "Imli and Roasted Jeera Fizz" },
        { url: "/images/menu/drinks.svg", alt: "Chilled Zafrani Badam Sharbat" },
        { url: "/images/menu/desserts.svg", alt: "Evening chai paired with warm mithai" },
      ],
      drinksMenuHref: "/page/drinks-menu",
      drinksMenuLabel: "View full beverages menu PDF",
    },

    press: {
      title: "Press & Recognition",
      subtitle:
        "Celebrated by Lahore food critics, dining guides, and generations of guests across Gulberg and DHA.",
      featuredArticle: {
        publication: "Lahore Culinary Review",
        title: "Inside Shahi Darbar: Preserving the Art of Wood-Fired Karahi & Royal Mughlai Dining",
        summary:
          "From its glowing iron karahis on MM Alam Road to its refined family dining halls in DHA Phase 5, Shahi Darbar proves that heritage Pakistani cuisine thrives when patience, pure ingredients, and modern hospitality meet.",
        url: "/story",
        ctaLabel: "Read Our Heritage Story",
      },
      images: [
        { url: "/images/banners/dining-room.svg", alt: "Shahi Darbar dining hall" },
        { url: "/images/menu/karahi.svg", alt: "Signature Lahori Mutton Karahi" },
        { url: "/images/menu/bbq.svg", alt: "Live charcoal BBQ skewers" },
        { url: "/images/banners/gulberg-branch.svg", alt: "Gulberg III MM Alam Road branch" },
        { url: "/images/banners/dha-branch.svg", alt: "DHA Phase 5 Sector CCA dining room" },
        { url: "/images/menu/platters.svg", alt: "Royal Family Dastarkhwan spread" },
      ],
    },

    ourLocations: {
      title: "Our Locations",
      subtitle:
        "Two welcoming dining rooms in Lahore — Gulberg III (MM Alam Road) and DHA Phase 5 (Sector CCA).",
      cards: [
        {
          locationSlug: "gulberg",
          headline: "Shahi Darbar — Gulberg III",
          description:
            "Our flagship culinary landmark on MM Alam Road featuring brass-lantern dining halls, valet parking, and rapid online pickup and delivery across central Lahore.",
          imageUrl: "/images/banners/gulberg-branch.svg",
          imageAlt: "Shahi Darbar Gulberg III MM Alam Road dining room",
        },
        {
          locationSlug: "dha",
          headline: "Shahi Darbar — DHA Phase 5",
          description:
            "Our spacious contemporary sanctuary in Sector CCA with private family booths, celebratory banquet alcoves, and fast delivery across DHA Phases 1–8.",
          imageUrl: "/images/banners/dha-branch.svg",
          imageAlt: "Shahi Darbar DHA Phase 5 Sector CCA dining room",
        },
      ],
    },

    pdfMenus: {
      title: "Dine-In & Printable Menus",
      subtitle:
        "Browse our curated PKR dine-in and beverage PDF menus, or switch to online ordering for live customization.",
      items: [
        {
          id: "pdf-full",
          title: "Complete Dine-In Menu (PKR)",
          description:
            "Full selection of Starters & Chaat, Karahi & Handi, Charcoal BBQ, Nihari & Kunna, Biryani, Tandoori Breads, Family Platters, and Mithai.",
          url: "/pdfs/shahi-darbar-dine-in-menu.pdf",
        },
        {
          id: "pdf-karahi-bbq",
          title: "Karahi, Handi & Charcoal BBQ",
          description:
            "Signature wok-fired chicken, mutton, and prawn karahis paired with overnight-marinated charcoal kababs.",
          url: "/pdfs/shahi-darbar-dine-in-menu.pdf",
        },
        {
          id: "pdf-platters",
          title: "Family Dastarkhwan & Catering",
          description:
            "Curated sharing feasts for 4 to 6 guests plus banquet and event packages across Lahore.",
          url: "/pdfs/shahi-darbar-dine-in-menu.pdf",
        },
        {
          id: "pdf-beverages",
          title: "Lassi, Sharbat & Chai Menu",
          description:
            "100% zero-proof house lassis, botanical coolers, Karak Doodh Patti, and Kashmiri Gulabi Chai.",
          url: "/pdfs/shahi-darbar-beverages-menu.pdf",
        },
      ],
    },

    drinksMenu: {
      title: "Beverages, Lassi & Chai Menu",
      subtitle:
        "Explore our 100% zero-proof collection of hand-churned Lahori lassis, seasonal sharbats, botanical coolers, and artisanal chai.",
      pdfUrl: "/pdfs/shahi-darbar-beverages-menu.pdf",
    },

    cityPages: {
      gulberg: {
        slug: "gulberg",
        title: "Shahi Darbar Gulberg III",
        subtitle: "14-B MM Alam Road, Block C2, Gulberg III, Lahore",
        description:
          "Located in the heart of MM Alam Road, our Gulberg III flagship brings together smoky charcoal BBQ, sizzling Lahori karahis, and gracious family dining in Lahore.",
        heroImageUrl: "/images/banners/gulberg-branch.svg",
        highlights: [
          "Flagship dining room on MM Alam Road with dedicated valet parking",
          "Live clay tandoor & charcoal BBQ kitchen open daily until 12:30 AM",
          "Fast hot delivery within 10 km across Gulberg, Model Town & Cantt",
          "Private family dining spaces for celebrations & corporate lunches",
        ],
        seoTitle: "Shahi Darbar Gulberg III (MM Alam Road) | Lahori Mughlai & Karahi",
        seoDescription:
          "Dine in or order online from Shahi Darbar on MM Alam Road, Gulberg III, Lahore. Authentic Lahori Mutton Karahi, BBQ, Biryani, and zero-proof sharbats in PKR.",
      },
      dha: {
        slug: "dha",
        title: "Shahi Darbar DHA Phase 5",
        subtitle: "Plot 42, Sector CCA, DHA Phase 5, Lahore",
        description:
          "Our contemporary DHA Phase 5 branch offers spacious family halls, private majlis alcoves, and swift delivery across Defence Housing Authority.",
        heroImageUrl: "/images/banners/dha-branch.svg",
        highlights: [
          "Spacious Sector CCA dining hall & private family alcoves",
          "100% Zabiha Halal kitchen & strictly zero-proof artisanal beverage bar",
          "Hot doorstep delivery within 12 km across DHA Phases 1 through 8",
          "Convenient online pickup & group ordering for offices and gatherings",
        ],
        seoTitle: "Shahi Darbar DHA Phase 5 Lahore | Lahori Mughlai & Karahi",
        seoDescription:
          "Visit or order online from Shahi Darbar in Sector CCA, DHA Phase 5, Lahore. Wood-fired karahis, charcoal BBQ, Nalli Nihari, and family platters in PKR.",
      },
    },

    giftCards: {
      title: "Give the Gift of a Royal Feast",
      subtitle:
        "Instant digital e-gift cards in PKR redeemable for dine-in and online ordering at both Gulberg III and DHA Phase 5.",
      description:
        "Celebrate Eid, birthdays, weddings, and milestones with a Shahi Darbar digital gift card — zero expiry dates and instant code delivery.",
      themes: [
        {
          id: "gift-card",
          name: "Classic Darbar Gold",
          headline: "Shahi Darbar Gift",
          accentColor: "#D49653",
          bgColor: "#16120D",
          pattern: "royal",
        },
        {
          id: "happy-birthday",
          name: "Happy Birthday",
          headline: "Happy Birthday",
          accentColor: "#EDA85C",
          bgColor: "#1D1418",
          pattern: "birthday",
        },
        {
          id: "happy-holidays",
          name: "Eid & Celebrations",
          headline: "Eid Mubarak",
          accentColor: "#E5B870",
          bgColor: "#101C18",
          pattern: "holidays",
        },
        {
          id: "thank-you",
          name: "Thank You",
          headline: "With Gratitude",
          accentColor: "#D49653",
          bgColor: "#141820",
          pattern: "thankyou",
        },
      ],
      presetAmountsPkr: [2000, 3500, 5000, 10000, 25000],
      minAmountPkr: 1000,
      maxAmountPkr: 100000,
      serviceFeeRate: 0.05,
    },
  },

  settings: {
    onlineOrderingPaused: false,
    pausedMessage:
      "Online ordering is temporarily paused due to high kitchen volume. Please call our Gulberg or DHA branch directly.",
    taxRate: 0.16,
    loyaltyPointsPerUnit: 10,
    giftCardFeeRate: 0.05,
    deliveryFeePkr: 250,
    minDeliveryOrderPkr: 1500,
  },
};
