export const LOCATION_SLUGS = ["gulberg", "dha"] as const;

export type LocationSlug = (typeof LOCATION_SLUGS)[number];

export function isValidLocationSlug(value: string): value is LocationSlug {
  return (LOCATION_SLUGS as readonly string[]).includes(value);
}

export interface CurrencyConfig {
  code: "PKR" | "USD" | "AED" | "GBP";
  symbol: string;
  locale: string;
  decimals: 0 | 2;
  stripeCurrency: string;
  /**
   * App prices are stored in whole PKR rupees (not paisas).
   * Stripe PaymentIntents for `pkr` still require smallest currency units (paisas),
   * so this multiplier is applied ONLY at the Stripe API boundary.
   */
  stripeMinorUnitMultiplier: 1 | 100;
}

export interface PromoCodeRule {
  type: "percent" | "fixed";
  /** Percentage (e.g. 10 for 10%) or fixed amount in whole PKR rupees */
  value: number;
  minSubtotalPkr?: number;
  description: string;
}

export interface RuntimeIdentifiersConfig {
  storagePrefix: string;
  giftCardPrefix: string;
  orderPrefix: string;
  reservationPrefix: string;
  sampleGiftCardCodes: readonly string[];
  promoCodes: Record<string, PromoCodeRule>;
  upsellItemIds: readonly string[];
}

export interface RegionalConfig {
  countryName: string;
  cityRegionLabel: string;
  timeZone: string;
  timeZoneLabel: string;
  distanceUnit: "km" | "miles";
  phoneCountryCode: string;
  phonePlaceholder: string;
  postalPlaceholder: string;
  cityPlaceholder: string;
  regionCodeDefault: string;
  contactEmail: string;
  defaultLocationSlug: LocationSlug;
}

export interface CityAttraction {
  name: string;
  detail: string;
}

export interface TaxonomyDefinition {
  title: string;
  eyebrow: string;
  description: string;
  categories?: string[];
  keywords?: string[];
  mostOrdered?: boolean;
}

export interface TemplateBlueprint {
  storeSchemaVersion: number;
  identifiers: RuntimeIdentifiersConfig;
  currency: CurrencyConfig;
  regional: RegionalConfig;
  locationSlugs: readonly LocationSlug[];
  cityAttractions: Record<LocationSlug, CityAttraction[]>;
  taxonomies: {
    food: Record<string, TaxonomyDefinition>;
    drinks: Record<string, TaxonomyDefinition>;
  };
}

export const TEMPLATE_CONFIG: TemplateBlueprint = {
  storeSchemaVersion: 2,
  identifiers: {
    storagePrefix: "shahi_darbar",
    giftCardPrefix: "SDGC",
    orderPrefix: "SD",
    reservationPrefix: "RES",
    sampleGiftCardCodes: ["SDGC-1998-GOLD", "SDGC-2026-DEMO"],
    promoCodes: {
      SHAHI10: {
        type: "percent",
        value: 10,
        description: "10% off your order",
      },
      LAHORE500: {
        type: "fixed",
        value: 500,
        minSubtotalPkr: 2500,
        description: "Rs. 500 off orders of Rs. 2,500+",
      },
    },
    upsellItemIds: [
      "roghani-naan",
      "garlic-kalonji-naan",
      "lahori-aloo-samosa",
      "multani-mango-lassi",
      "hot-gulab-jamun",
      "zeera-podina-raita",
    ],
  },
  currency: {
    code: "PKR",
    symbol: "Rs.",
    locale: "en-PK",
    decimals: 0,
    stripeCurrency: "pkr",
    stripeMinorUnitMultiplier: 100,
  },
  regional: {
    countryName: "Pakistan",
    cityRegionLabel: "Lahore",
    timeZone: "Asia/Karachi",
    timeZoneLabel: "Pakistan Standard Time",
    distanceUnit: "km",
    phoneCountryCode: "+92",
    phonePlaceholder: "+92 300 5550140",
    postalPlaceholder: "54660",
    cityPlaceholder: "Lahore",
    regionCodeDefault: "Punjab",
    contactEmail: "concierge@shahidarbar.example",
    defaultLocationSlug: "gulberg",
  },
  locationSlugs: LOCATION_SLUGS,
  cityAttractions: {
    gulberg: [
      {
        name: "MM Alam Road & Liberty Market",
        detail:
          "Steps from Lahore's premier dining and shopping boulevard — ideal for family dinners, festive shopping evenings, and quick takeaway.",
      },
      {
        name: "Gaddafi Stadium & Nishtar Park Sports Complex",
        detail:
          "Less than 10 minutes away for pre-match karahi feasts and celebratory late-night dastarkhwan gatherings.",
      },
      {
        name: "Main Boulevard Gulberg & Hussain Chowk",
        detail:
          "Effortless access from Gulberg II, Model Town, and Cantt with dedicated valet parking at our Block C2 courtyard.",
      },
    ],
    dha: [
      {
        name: "DHA Phase 5 Sector CCA & Penta Square",
        detail:
          "Situated in the heart of Phase 5 Commercial with spacious family halls, private majlis dining, and seamless curbside pickup.",
      },
      {
        name: "Defence Raya Golf & Country Club",
        detail:
          "Minutes away from Phase 6 and Raya — a refined Lahori destination for business luncheons and weekend celebrations.",
      },
      {
        name: "Lahore Ring Road & Allama Iqbal International Airport",
        detail:
          "Direct connectivity via Ring Road Interchange for travelers, corporate hosts, and guests arriving from across Lahore.",
      },
    ],
  },
  taxonomies: {
    food: {
      karahi: {
        title: "Signature Lahori Karahi & Handi",
        eyebrow: "Wok-Seared Over High Flame",
        description:
          "Explore wood-fired Lahori Mutton Karahi, Chicken Karahi, Shinwari Namkeen Karahi, and clay-pot Makhani & Achari Handis prepared in pure desi ghee.",
        categories: ["Karahi & Handi"],
        keywords: ["karahi", "handi", "korma"],
      },
      bbq: {
        title: "Charcoal BBQ & Live Tandoor",
        eyebrow: "Over Glowing Acacia Coals",
        description:
          "Overnight-marinated Chicken Malai Boti, Charcoal Chicken Tikka, Beef Seekh Kabab, Peshawari Chapli Kabab, and Tandoori Mutton Chops.",
        categories: ["BBQ & Tandoor"],
        keywords: ["boti", "tikka", "kabab", "chops", "grill"],
      },
      biryani: {
        title: "Aromatic Dum Biryani & Yakhni Pulao",
        eyebrow: "Aged Pakistani Sella Basmati",
        description:
          "Sealed clay-pot Matka Mutton Biryani, saffron Chicken Dum Biryani, and slow-simmered Lahori Mutton Yakhni Pulao served with chilled raita.",
        categories: ["Biryani & Pulao"],
        keywords: ["biryani", "pulao"],
      },
      nihari: {
        title: "Slow-Simmered Nihari, Kunna & Haleem",
        eyebrow: "Overnight Heritage Recipes",
        description:
          "18-spice Slow-Simmered Nalli Nihari, earthenware Chinioti Mutton Kunna, and Shahi Beef & Lentil Haleem paired with warm Khamiri Roti.",
        categories: ["Nihari & Specials"],
        keywords: ["nihari", "kunna", "haleem"],
      },
      tandoori: {
        title: "Artisan Tandoori Breads & Naan",
        eyebrow: "Fresh From Our Clay Tandoor",
        description:
          "Sesame-brushed Roghani Naan, Garlic & Kalonji Naan, naturally fermented Khamiri Roti, Spiced Mutton Qeema Naan, and Desi Ghee Laccha Paratha.",
        categories: ["Tandoori Breads"],
        keywords: ["naan", "roti", "paratha"],
      },
      platters: {
        title: "Family Dastarkhwan Platters",
        eyebrow: "Curated Feasts For 4 To 6 Guests",
        description:
          "Generous sharing platters uniting full karahis, live charcoal BBQ skewers, fragrant biryani, fresh naans, and house chutneys.",
        categories: ["Family Platters"],
        keywords: ["dastarkhwan", "platter", "feast"],
      },
      vegetarian: {
        title: "Vegetarian Sabzi, Daal & Chaat",
        eyebrow: "Heirloom Spices & Pure Ghee",
        description:
          "24-Hour charcoal-simmered Daal Makhani, house-pressed Palak Paneer, Lahori Paneer Karahi, Anarkali Papri Chaat, and Subz Zafrani Biryani.",
        categories: ["Sabzi & Daal", "Starters & Chaat"],
        keywords: ["paneer", "daal", "chana", "samosa", "chaat", "subz"],
      },
      mithai: {
        title: "Traditional Lahori Mithai & Desserts",
        eyebrow: "Royal Sweet Finales",
        description:
          "Finish your dastarkhwan with saffron-rabri Shahi Tukray, clay-pot Zafrani Kheer, and warm pistachio Gulab Jamun.",
        categories: ["Mithai & Desserts"],
        keywords: ["tukray", "kheer", "gulab jamun"],
      },
      curry: {
        title: "Signature Mughlai Curries & Karahi",
        eyebrow: "Tailored To Your Spice Level",
        description:
          "From velvety Chicken Makhani Handi and Mughlai Badami Mutton Korma to smoky wok-fired Lahori Karahis.",
        categories: ["Karahi & Handi", "Nihari & Specials", "Sabzi & Daal"],
      },
    },
    drinks: {
      "lassi-sharbat": {
        title: "Hand-Churned Lassi & Zafrani Sharbats",
        eyebrow: "100% Zero-Proof Artisanal Bar",
        description:
          "Lahori Pede Wali Sweet Lassi, Chaunsa Mango Lassi, and chilled Zafrani Badam Sharbat steeped with saffron and cardamom.",
        categories: ["Chai, Lassi & Sharbat"],
        keywords: ["lassi", "sharbat", "mango", "badam"],
      },
      "chai-kahwa": {
        title: "Karak Doodh Patti & Kashmiri Gulabi Chai",
        eyebrow: "Slow-Simmered To Order",
        description:
          "Full-cream cardamom Karak Doodh Patti Chai and rose-tinted Kashmiri Gulabi Chai crowned with crushed almonds and pistachios.",
        categories: ["Chai, Lassi & Sharbat"],
        keywords: ["chai", "doodh patti", "kashmiri"],
      },
      drinks: {
        title: "Artisanal Sharbats, Lassi & Botanical Coolers",
        eyebrow: "100% Zero-Proof Craft Program",
        description:
          "Pair your karahi and charcoal BBQ with Lahori Mint Margarita, Imli & Roasted Jeera Fizz, Chaunsa Mango Lassi, and Kashmiri Chai.",
        categories: ["Chai, Lassi & Sharbat", "Botanical Coolers"],
      },
    },
  },
};

export const STORE_RUNTIME_KEYS = {
  kvStoreKey: `${TEMPLATE_CONFIG.identifiers.storagePrefix}:runtime-store:v${TEMPLATE_CONFIG.storeSchemaVersion}`,
  cartCookieName: `${TEMPLATE_CONFIG.identifiers.storagePrefix}_cart`,
  userCookieName: `${TEMPLATE_CONFIG.identifiers.storagePrefix}_user`,
  adminCookieName: `${TEMPLATE_CONFIG.identifiers.storagePrefix}_admin_session`,
  cartLocalStorageKey: `${TEMPLATE_CONFIG.identifiers.storagePrefix}_cart_v${TEMPLATE_CONFIG.storeSchemaVersion}`,
  cartIdLocalStorageKey: `${TEMPLATE_CONFIG.identifiers.storagePrefix}_cart_id`,
  configUpdatedEvent: `${TEMPLATE_CONFIG.identifiers.storagePrefix}:site-config-updated`,
  configBroadcastChannel: `${TEMPLATE_CONFIG.identifiers.storagePrefix}-site-config`,
  sessionKeySalt: `${TEMPLATE_CONFIG.identifiers.storagePrefix}-session-key-v1`,
} as const;
