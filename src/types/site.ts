import type { LocationSlug } from "@/config/site.config";

export type { LocationSlug };

export interface ThemeConfig {
  brandPrimary: string;
  brandLight: string;
  brandDark: string;
  brandAccessibleOverPrimary: string;
  bgPrimary: string;
  bgTertiary: string;
  bgSecondary: string;
  bgOverlay: string;
  bgBlurDark: string;
  textPrimary: string;
  textSecondary: string;
  textPlaceholder: string;
  borderInput: string;
  borderInputFocused: string;
  successColor: string;
  warningColor: string;
  dangerColor: string;
  infoColor: string;
}

export interface AnnouncementConfig {
  enabled: boolean;
  text: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface NavLink {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  children?: NavLink[];
}

export interface HeaderConfig {
  navLinks: NavLink[];
  signInLabel: string;
  signInHref: string;
  orderCtaLabel: string;
  orderCtaHref: string;
}

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterConfig {
  qrCodeUrl: string;
  appStoreUrl: string;
  googlePlayUrl: string;
  appHeadline: string;
  appDescription: string;
  socialLinks: {
    instagram: string;
    facebook: string;
  };
  foodLinks: FooterLink[];
  drinksLinks: FooterLink[];
  legalLinks: FooterLink[];
  copyrightText: string;
  poweredByText: string;
  poweredByUrl: string;
}

export interface HeroConfig {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  videoWebmUrl: string;
  videoMp4Url: string;
  posterUrl: string;
}

export interface FeaturedDishRef {
  id: string;
  name: string;
  href: string;
  imageUrl: string;
  menuItemId?: string;
}

export interface FeaturedRailConfig {
  heading: string;
  ctaLabel: string;
  ctaHref: string;
  items: FeaturedDishRef[];
}

export interface FullBleedBannerConfig {
  id: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
}

export interface SplitSectionConfig {
  id: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
  imagePosition: "left" | "right";
}

export interface GoldBannerConfig {
  id: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface PhotoStripConfig {
  id: string;
  images: {
    url: string;
    alt: string;
  }[];
}

export interface GalleryPhoto {
  id: string;
  url: string;
  alt: string;
}

export interface GallerySectionConfig {
  heading: string;
  photos: GalleryPhoto[];
}

export interface HighlightCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export interface HighlightsSectionConfig {
  heading?: string;
  cards: HighlightCard[];
}

export interface FindYourWayConfig {
  heading: string;
  addresses: {
    locationSlug: LocationSlug;
    label: string;
    address: string;
    href: string;
  }[];
}

export interface GuestReview {
  id: string;
  author: string;
  rating: number;
  text: string;
  locationSlug?: LocationSlug;
  dateLabel?: string;
}

export interface ReviewsSectionConfig {
  heading: string;
  reviews: GuestReview[];
}

export interface SocialLinkCard {
  id: string;
  platform: "instagram" | "facebook";
  label: string;
  handle: string;
  href: string;
}

export interface ConnectSectionConfig {
  heading: string;
  cards: SocialLinkCard[];
}

export interface FaqItem {
  id: string;
  question: string;
  answerHtml: string;
  plainAnswer: string;
}

export interface FaqSectionConfig {
  heading: string;
  items: FaqItem[];
}

export interface LocationsSectionConfig {
  heading: string;
  defaultLocation: LocationSlug;
}

export interface HomepageConfig {
  hero: HeroConfig;
  featuredRail: FeaturedRailConfig;
  storyBanner: FullBleedBannerConfig;
  signatureDishesSplit: SplitSectionConfig;
  drinksGoldBanner: GoldBannerConfig;
  drinksPhotoStrip: PhotoStripConfig;
  orderOnlineSplit: SplitSectionConfig;
  aroundTheTableGallery: GallerySectionConfig;
  cateringGoldBanner: GoldBannerConfig;
  cateringHighlights: HighlightsSectionConfig;
  reservationsSplit: SplitSectionConfig;
  heritageBanner: FullBleedBannerConfig;
  findYourWay: FindYourWayConfig;
  reviews: ReviewsSectionConfig;
  rewardsBanner: FullBleedBannerConfig;
  connectOnline: ConnectSectionConfig;
  faq: FaqSectionConfig;
  ourLocations: LocationsSectionConfig;
}

export type DayOfWeek =
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday";

export interface DayHours {
  day: DayOfWeek;
  closed: boolean;
  openTime?: string;
  closeTime?: string;
  displayText: string;
}

export interface LocationSchedule {
  store: DayHours[];
  pickup: DayHours[];
  delivery: DayHours[];
}

export interface LocationConfig {
  slug: LocationSlug;
  name: string;
  shortName: string;
  address: string;
  street: string;
  cityStateZip: string;
  phone: string;
  altPhone?: string;
  email?: string;
  lat: number;
  lon: number;
  staticMapUrl: string;
  googleMapsSearchUrl: string;
  directionsUrl: string;
  cidUrl: string;
  photoUrl: string;
  orderingEnabled: boolean;
  reservationsEnabled: boolean;
  estimatedPrepMinutes: number;
  deliveryRadiusKm: number;
  hours: LocationSchedule;
}

export interface ModifierOption {
  id: string;
  name: string;
  /** Upcharge in whole PKR rupees (not paisas) */
  priceDeltaPkr: number;
  defaultSelected?: boolean;
  childGroups?: ModifierGroup[];
}

export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  minSelect: number;
  maxSelect: number;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  slug: string;
  name: string;
  nameByLocation?: Partial<Record<LocationSlug, string>>;
  description: string;
  imageUrl?: string;
  category: string;
  /** Menu prices in whole PKR rupees (not paisas) */
  pricePkrByLocation: Record<LocationSlug, number>;
  hasVariablePrice?: boolean;
  availableByLocation: Record<LocationSlug, boolean>;
  mostOrderedByLocation: Record<LocationSlug, boolean>;
  modifiers: ModifierGroup[];
  notEligibleForPoints?: boolean;
  dietaryTags?: string[];
}

export interface MenuConfig {
  categoriesByLocation: Record<LocationSlug, string[]>;
  categorySubtitles: Record<string, string>;
  items: MenuItem[];
}

export interface StoryChapter {
  id: string;
  roman: string;
  title: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
}

export interface StoryPageConfig {
  title: string;
  subtitle: string;
  heroImageUrl: string;
  chapters: StoryChapter[];
  quote: {
    text: string;
    author: string;
    role: string;
  };
  philosophyHeading: string;
  philosophyItems: {
    id: string;
    title: string;
    description: string;
  }[];
}

export interface CateringPageConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  introHeading: string;
  introBody: string;
  serviceCards: {
    id: string;
    title: string;
    description: string;
  }[];
  highlightCards: HighlightCard[];
  extraImages: {
    url: string;
    alt: string;
  }[];
  guestOptions: string[];
  fulfillmentOptions: ("Delivery" | "Pickup")[];
}

export interface BeveragesPageConfig {
  title: string;
  subtitle: string;
  intro: string;
  featuredDrinks: {
    id: string;
    name: string;
    description: string;
    category: "Lassi & Sharbat" | "Zero Proof" | "Chai & Kahwa" | "Traditional";
  }[];
  images: {
    url: string;
    alt: string;
  }[];
  drinksMenuHref: string;
  drinksMenuLabel: string;
}

export interface PressPageConfig {
  title: string;
  subtitle: string;
  featuredArticle: {
    publication: string;
    title: string;
    summary: string;
    url: string;
    ctaLabel: string;
  };
  images: {
    url: string;
    alt: string;
  }[];
}

export interface OurLocationsPageConfig {
  title: string;
  subtitle: string;
  cards: {
    locationSlug: LocationSlug;
    headline: string;
    description: string;
    imageUrl: string;
    imageAlt: string;
  }[];
}

export interface PdfMenuEntry {
  id: string;
  title: string;
  description?: string;
  url: string;
}

export interface PdfMenusPageConfig {
  title: string;
  subtitle: string;
  items: PdfMenuEntry[];
}

export interface DrinksMenuPageConfig {
  title: string;
  subtitle: string;
  pdfUrl: string;
}

export interface CityLandingPageConfig {
  slug: LocationSlug;
  title: string;
  subtitle: string;
  description: string;
  heroImageUrl: string;
  highlights: string[];
  seoTitle: string;
  seoDescription: string;
}

export interface GiftCardTheme {
  id: string;
  name: string;
  headline: string;
  accentColor: string;
  bgColor: string;
  pattern: "royal" | "birthday" | "holidays" | "thankyou";
}

export interface GiftCardsPageConfig {
  title: string;
  subtitle: string;
  description: string;
  themes: GiftCardTheme[];
  /** Preset gift card denominations in whole PKR rupees */
  presetAmountsPkr: number[];
  /** Minimum custom gift card amount in whole PKR rupees */
  minAmountPkr: number;
  /** Maximum custom gift card amount in whole PKR rupees */
  maxAmountPkr: number;
  serviceFeeRate: number;
}

export interface PagesConfig {
  story: StoryPageConfig;
  catering: CateringPageConfig;
  beverages: BeveragesPageConfig;
  press: PressPageConfig;
  ourLocations: OurLocationsPageConfig;
  pdfMenus: PdfMenusPageConfig;
  drinksMenu: DrinksMenuPageConfig;
  cityPages: Record<LocationSlug, CityLandingPageConfig>;
  giftCards: GiftCardsPageConfig;
}

export interface SettingsConfig {
  onlineOrderingPaused: boolean;
  pausedMessage: string;
  taxRate: number;
  /** Loyalty points earned per Rs. 100 spent online (1 point = Rs. 1 on redemption) */
  loyaltyPointsPerUnit: number;
  giftCardFeeRate: number;
  /** Flat delivery fee in whole PKR rupees */
  deliveryFeePkr: number;
  /** Minimum order subtotal for delivery in whole PKR rupees */
  minDeliveryOrderPkr: number;
}

export interface BrandConfig {
  name: string;
  seoTitle: string;
  seoDescription: string;
  whiteLogoUrl: string;
  goldLogoUrl: string;
  faviconUrl: string;
  establishedYear: number;
}

export interface SiteConfig {
  brand: BrandConfig;
  theme: ThemeConfig;
  announcement: AnnouncementConfig;
  header: HeaderConfig;
  footer: FooterConfig;
  homepage: HomepageConfig;
  locations: Record<LocationSlug, LocationConfig>;
  pages: PagesConfig;
  settings: SettingsConfig;
}

/* ============================================================
   Operational & Runtime Types (All Monetary Values in Whole PKR)
   ============================================================ */

export type FulfillmentType = "pickup" | "delivery";

export interface SelectedModifier {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  priceDeltaPkr: number;
  nestedSelections?: SelectedModifier[];
}

export interface CartItem {
  id: string;
  menuItemId: string;
  name: string;
  imageUrl?: string;
  basePricePkr: number;
  unitPricePkr: number;
  quantity: number;
  selectedModifiers: SelectedModifier[];
  specialInstructions?: string;
  notEligibleForPoints?: boolean;
  addedByName?: string;
}

export interface CartState {
  locationSlug: LocationSlug;
  fulfillment: FulfillmentType;
  scheduledFor: string | null;
  deliveryAddress?: string;
  items: CartItem[];
  tipPercent: number;
  customTipPkr?: number;
  promoCode?: string;
  redeemPoints?: number;
}

export type OrderStatus =
  | "received"
  | "confirmed"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  locationSlug: LocationSlug;
  fulfillment: FulfillmentType;
  scheduledFor: string | null;
  status: OrderStatus;
  customer: {
    name: string;
    email: string;
    phone: string;
    deliveryAddress?: string;
    deliveryInstructions?: string;
  };
  items: CartItem[];
  subtotalPkr: number;
  taxPkr: number;
  tipPkr: number;
  deliveryFeePkr: number;
  discountPkr: number;
  totalPkr: number;
  pointsEarned: number;
  pointsRedeemed: number;
  paymentMethod: "card" | "gift_card" | "pay_at_store";
  giftCardCodeUsed?: string;
  groupOrderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroupOrderParticipant {
  id: string;
  name: string;
  joinedAt: string;
  items: CartItem[];
}

export interface GroupOrderRecord {
  id: string;
  shareCode: string;
  locationSlug: LocationSlug;
  fulfillment: FulfillmentType;
  hostName: string;
  hostEmail?: string;
  spendingLimitPkr?: number;
  status: "open" | "locked" | "submitted";
  participants: GroupOrderParticipant[];
  createdAt: string;
  expiresAt: string;
}

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "seated"
  | "completed"
  | "cancelled";

export interface ReservationRecord {
  id: string;
  confirmationCode: string;
  locationSlug: LocationSlug;
  date: string;
  time: string;
  partySize: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  occasion?: string;
  seatingPreference?: string;
  specialRequests?: string;
  status: ReservationStatus;
  createdAt: string;
}

export type CateringStatus = "new" | "contacted" | "quoted" | "confirmed" | "archived";

export interface CateringRecord {
  id: string;
  locationSlug: LocationSlug;
  fulfillment: "Delivery" | "Pickup";
  eventDate: string;
  eventTime?: string;
  guestRange: string;
  eventType?: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  companyName?: string;
  deliveryAddress?: string;
  notes?: string;
  status: CateringStatus;
  createdAt: string;
}

export type CareerStatus = "new" | "reviewing" | "interview" | "hired" | "archived";

export interface CareerRecord {
  id: string;
  locationSlug: LocationSlug;
  position: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  availability: string;
  experienceSummary: string;
  status: CareerStatus;
  createdAt: string;
}

export interface GiftCardRecord {
  id: string;
  code: string;
  themeId: string;
  initialAmountPkr: number;
  balancePkr: number;
  serviceFeePkr: number;
  totalChargedPkr: number;
  purchaserName: string;
  purchaserEmail: string;
  recipientName: string;
  recipientEmail: string;
  message?: string;
  deliveryDate?: string;
  active: boolean;
  createdAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  type: "earn" | "redeem" | "bonus" | "adjust";
  points: number;
  description: string;
  orderId?: string;
  createdAt: string;
}

export interface LoyaltyAccount {
  id: string;
  phone: string;
  email?: string;
  name?: string;
  pointsBalance: number;
  lifetimePoints: number;
  transactions: LoyaltyTransaction[];
  createdAt: string;
  updatedAt: string;
}

export interface RuntimeOperationsStore {
  orders: OrderRecord[];
  groupOrders: GroupOrderRecord[];
  reservations: ReservationRecord[];
  cateringInquiries: CateringRecord[];
  careerApplications: CareerRecord[];
  giftCards: GiftCardRecord[];
  loyaltyAccounts: LoyaltyAccount[];
}
