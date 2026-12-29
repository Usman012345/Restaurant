import type { MenuConfig, MenuItem, ModifierGroup } from "@/types/site";

/* ============================================================
   Reusable Modifier Builders (Whole PKR Rupees — NOT Paisas)
   ============================================================ */

const SPICE_LEVEL_GROUP: ModifierGroup = {
  id: "mod-spice-level",
  name: "Spice Level",
  required: true,
  minSelect: 1,
  maxSelect: 1,
  options: [
    { id: "spice-mild", name: "Mild (Creamy / Kids Friendly)", priceDeltaPkr: 0 },
    {
      id: "spice-lahori",
      name: "Lahori Medium (Chef Recommended)",
      priceDeltaPkr: 0,
      defaultSelected: true,
    },
    { id: "spice-spicy", name: "Desi Spicy", priceDeltaPkr: 0 },
    { id: "spice-extra-mirch", name: "Extra Mirch & Ginger", priceDeltaPkr: 0 },
  ],
};

function makeSideGroup(slot: "first" | "second"): ModifierGroup {
  const prefix = slot === "first" ? "side1" : "side2";
  return {
    id: `mod-${prefix}`,
    name: slot === "first" ? "Choose Your Bread or Rice" : "Choose Your Accompaniment",
    required: true,
    minSelect: 1,
    maxSelect: 1,
    options: [
      {
        id: `${prefix}-roghani-naan`,
        name: "Roghani Naan",
        priceDeltaPkr: 0,
        defaultSelected: slot === "first",
      },
      {
        id: `${prefix}-garlic-naan`,
        name: "Garlic Butter Naan",
        priceDeltaPkr: 80,
      },
      {
        id: `${prefix}-daal-shorba`,
        name: "Lahori Daal Shorba",
        priceDeltaPkr: 0,
        childGroups: [
          {
            id: `${prefix}-daal-size`,
            name: "Serving Size",
            required: true,
            minSelect: 1,
            maxSelect: 1,
            options: [
              { id: `${prefix}-daal-cup`, name: "Cup", priceDeltaPkr: 0, defaultSelected: true },
              { id: `${prefix}-daal-bowl`, name: "Full Bowl", priceDeltaPkr: 250 },
            ],
          },
        ],
      },
      {
        id: `${prefix}-kachumber-salad`,
        name: "Fresh Kachumber Salad",
        priceDeltaPkr: 0,
        defaultSelected: slot === "second",
        childGroups: [
          {
            id: `${prefix}-salad-dressing`,
            name: "Finishing",
            required: true,
            minSelect: 1,
            maxSelect: 1,
            options: [
              {
                id: `${prefix}-dress-lemon-chaat`,
                name: "Fresh Lemon & Chaat Masala",
                priceDeltaPkr: 0,
                defaultSelected: true,
              },
              {
                id: `${prefix}-dress-mint-yogurt`,
                name: "Mint Yogurt Drizzle",
                priceDeltaPkr: 0,
              },
              {
                id: `${prefix}-dress-imli`,
                name: "Tamarind Glaze",
                priceDeltaPkr: 0,
              },
            ],
          },
        ],
      },
      { id: `${prefix}-zeera-rice`, name: "Steamed Zeera Basmati", priceDeltaPkr: 150 },
    ],
  };
}

const FIRST_SIDE_GROUP = makeSideGroup("first");
const SECOND_SIDE_GROUP = makeSideGroup("second");

function makeProteinAddOn(id: string, name: string, priceDeltaPkr: number): ModifierGroup {
  return {
    id: `mod-addon-${id}`,
    name: "Portion & Add-Ons",
    required: false,
    minSelect: 0,
    maxSelect: 1,
    options: [{ id: `addon-${id}`, name, priceDeltaPkr }],
  };
}

const BIRYANI_REMOVAL_GROUP: ModifierGroup = {
  id: "mod-biryani-removal",
  name: "Preparation Preferences",
  required: false,
  minSelect: 0,
  maxSelect: 2,
  options: [
    { id: "rem-no-aloo", name: "No Aloo (Potatoes)", priceDeltaPkr: 0 },
    { id: "rem-no-plum", name: "No Dried Aloobukhara", priceDeltaPkr: 0 },
  ],
};

const BBQ_MODIFIERS: ModifierGroup[] = [
  SPICE_LEVEL_GROUP,
  FIRST_SIDE_GROUP,
  SECOND_SIDE_GROUP,
];

function karahiHandiModifiers(
  protein: "chicken" | "mutton" | "beef" | "prawn" | "paneer"
): ModifierGroup[] {
  const addonMap = {
    chicken: makeProteinAddOn("chicken-kg", "Upgrade to Full 1 kg Karahi", 1600),
    mutton: makeProteinAddOn("mutton-kg", "Upgrade to Full 1 kg Mutton", 2600),
    beef: makeProteinAddOn("beef-extra", "Add Extra Bone Marrow (Nalli)", 650),
    prawn: makeProteinAddOn("prawn-extra", "Add Extra Jumbo Prawns", 950),
    paneer: makeProteinAddOn("paneer-extra", "Add Extra Charred Paneer", 450),
  };
  return [SPICE_LEVEL_GROUP, FIRST_SIDE_GROUP, SECOND_SIDE_GROUP, addonMap[protein]];
}

const PLATTER_ADDONS: ModifierGroup = {
  id: "mod-platter-addons",
  name: "Dastarkhwan Add-Ons",
  required: false,
  minSelect: 0,
  maxSelect: 3,
  options: [
    { id: "platter-addon-samosa", name: "Aloo Samosa Platter (6 Pcs)", priceDeltaPkr: 950 },
    { id: "platter-addon-lassi", name: "Sweet Lassi Pitcher (1.5 L)", priceDeltaPkr: 1450 },
    { id: "platter-addon-chai", name: "Peshawari Cardamom Chai Flask", priceDeltaPkr: 1200 },
  ],
};

const PLATTER_NAAN_UPGRADE: ModifierGroup = {
  id: "mod-platter-naan-upgrade",
  name: "Upgrade Tandoori Breads",
  required: false,
  minSelect: 0,
  maxSelect: 1,
  options: [
    {
      id: "platter-upgrade-garlic-naan",
      name: "Upgrade 6 Naans to Garlic Butter & Kalonji",
      priceDeltaPkr: 450,
    },
  ],
};

const PLATTER_MODIFIERS: ModifierGroup[] = [
  SPICE_LEVEL_GROUP,
  PLATTER_NAAN_UPGRADE,
  PLATTER_ADDONS,
];

const KIDS_MEAL_MODIFIERS: ModifierGroup[] = [
  {
    id: "mod-kids-drink",
    name: "Choice of Drink",
    required: true,
    minSelect: 1,
    maxSelect: 1,
    options: [
      { id: "kids-drink-mango", name: "Fresh Mango Nectar", priceDeltaPkr: 0 },
      { id: "kids-drink-sweet-lassi", name: "Mini Sweet Lassi", priceDeltaPkr: 0 },
    ],
  },
  {
    id: "mod-kids-dip",
    name: "Dipping Sauce",
    required: true,
    minSelect: 1,
    maxSelect: 1,
    options: [
      { id: "kids-dip-mild-raita", name: "Mild Yogurt Raita", priceDeltaPkr: 0 },
      { id: "kids-dip-imli", name: "Sweet Tamarind Dip", priceDeltaPkr: 0 },
      { id: "kids-dip-ketchup", name: "Tomato Ketchup", priceDeltaPkr: 0 },
    ],
  },
];

/* ============================================================
   Lahori Mughlai & Karahi Menu Catalog (Whole PKR Rupees)
   ============================================================ */

const MENU_ITEMS: MenuItem[] = [
  // -------------------- STARTERS & CHAAT (6) --------------------
  {
    id: "lahori-aloo-samosa",
    slug: "lahori-aloo-samosa",
    name: "Lahori Aloo Samosa (2 Pcs)",
    description:
      "Flaky golden pastry triangles stuffed with crushed coriander-spiced potatoes, green peas, and roasted cumin, served with imli and podina chutneys.",
    imageUrl: "/images/menu/starters.svg",
    category: "Starters & Chaat",
    pricePkrByLocation: { gulberg: 480, dha: 480 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },
  {
    id: "papri-chana-chaat",
    slug: "papri-chana-chaat",
    name: "Anarkali Papri Chaat",
    description:
      "Crisp wheat wafers, Kabuli chickpeas, and diced potatoes layered with whipped dahi, sweet tamarind reduction, green chili chutney, and house chaat masala.",
    imageUrl: "/images/menu/starters.svg",
    category: "Starters & Chaat",
    pricePkrByLocation: { gulberg: 690, dha: 720 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },
  {
    id: "lahori-fried-fish",
    slug: "lahori-fried-fish",
    name: "Lahori Ajwaini Fried Fish",
    description:
      "Boneless river rahu fillets marinated in carom seeds, crushed coriander, lemon, and besan batter, flash-fried until crisp.",
    imageUrl: "/images/menu/starters.svg",
    category: "Starters & Chaat",
    pricePkrByLocation: { gulberg: 1650, dha: 1750 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: false },
    modifiers: [],
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "chicken-pakora-platter",
    slug: "chicken-pakora-platter",
    name: "Crispy Chicken Pakora",
    description:
      "Bite-sized boneless chicken morsels marinated with ginger-garlic and whole spices in a light chickpea-flour crust.",
    imageUrl: "/images/menu/starters.svg",
    category: "Starters & Chaat",
    pricePkrByLocation: { gulberg: 1150, dha: 1150 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "dahi-bhallay",
    slug: "dahi-bhallay",
    name: "Shahi Dahi Bhallay",
    description:
      "Soft lentil dumplings soaked in chilled sweet yogurt, topped with pomegranate seeds, roasted cumin, and plum chutney.",
    imageUrl: "/images/menu/starters.svg",
    category: "Starters & Chaat",
    pricePkrByLocation: { gulberg: 650, dha: 650 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },
  {
    id: "darbar-starter-platter",
    slug: "darbar-starter-platter",
    name: "Darbar Tasting Tray",
    description:
      "Shareable starter board with Aloo Samosas, Chicken Pakora, Cheese Rolls, crispy papad, and three house chutneys.",
    imageUrl: "/images/menu/starters.svg",
    category: "Starters & Chaat",
    pricePkrByLocation: { gulberg: 1850, dha: 1850 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Halal"],
  },

  // -------------------- KARAHI & HANDI (7) --------------------
  {
    id: "lahori-chicken-karahi",
    slug: "lahori-chicken-karahi",
    name: "Lahori Chicken Karahi (Half)",
    description:
      "Wok-seared bone-in chicken cooked over high flame with vine-ripened tomatoes, crushed black pepper, ginger juliennes, and green chilies.",
    imageUrl: "/images/menu/karahi.svg",
    category: "Karahi & Handi",
    pricePkrByLocation: { gulberg: 2250, dha: 2350 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: karahiHandiModifiers("chicken"),
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "chicken-makhani-handi",
    slug: "chicken-makhani-handi",
    name: "Chicken Makhani Handi",
    description:
      "Clay-pot boneless chicken simmered in velvety tomato-butter gravy scented with kasuri methi and fresh cream.",
    imageUrl: "/images/menu/karahi.svg",
    category: "Karahi & Handi",
    pricePkrByLocation: { gulberg: 2350, dha: 2350 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: karahiHandiModifiers("chicken"),
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "chicken-achari-handi",
    slug: "chicken-achari-handi",
    name: "Chicken Achari Handi",
    description:
      "Boneless chicken slow-cooked in yogurt and tangy pickling spices — fennel, nigella, mustard seed, and fenugreek.",
    imageUrl: "/images/menu/karahi.svg",
    category: "Karahi & Handi",
    pricePkrByLocation: { gulberg: 2290, dha: 2290 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: karahiHandiModifiers("chicken"),
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "lahori-mutton-karahi",
    slug: "lahori-mutton-karahi",
    name: "Lahori Mutton Karahi (Half)",
    description:
      "Our signature tender goat cuts wok-tossed in desi ghee, fresh tomato reduction, coarse black pepper, and fresh coriander.",
    imageUrl: "/images/menu/karahi.svg",
    category: "Karahi & Handi",
    pricePkrByLocation: { gulberg: 3450, dha: 3550 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: karahiHandiModifiers("mutton"),
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "peshawari-shinwari-karahi",
    slug: "peshawari-shinwari-karahi",
    name: "Shinwari Namkeen Mutton Karahi",
    description:
      "Minimalist frontier-style mutton karahi cooked in its own rich juices with rock salt, whole tomatoes, and green chilies.",
    imageUrl: "/images/menu/karahi.svg",
    category: "Karahi & Handi",
    pricePkrByLocation: { gulberg: 3550, dha: 3550 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: true },
    modifiers: karahiHandiModifiers("mutton"),
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "mughlai-badami-korma",
    slug: "mughlai-badami-korma",
    name: "Mughlai Badami Mutton Korma",
    description:
      "Royal slow-braised mutton in caramelized onion, yogurt, roasted almond, saffron, and green cardamom gravy.",
    imageUrl: "/images/menu/karahi.svg",
    category: "Karahi & Handi",
    pricePkrByLocation: { gulberg: 2950, dha: 2950 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: karahiHandiModifiers("mutton"),
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "karachi-prawn-karahi",
    slug: "karachi-prawn-karahi",
    name: "Masala Prawn Karahi",
    description:
      "Wild-caught jumbo prawns sautéed in garlic butter, crushed tomatoes, roasted cumin, and fresh ginger.",
    imageUrl: "/images/menu/karahi.svg",
    category: "Karahi & Handi",
    pricePkrByLocation: { gulberg: 2850, dha: 2950 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: karahiHandiModifiers("prawn"),
    dietaryTags: ["Halal", "Gluten-Free"],
  },

  // -------------------- BBQ & TANDOOR (6) --------------------
  {
    id: "chicken-malai-boti",
    slug: "chicken-malai-boti",
    name: "Chicken Malai Boti",
    description:
      "Charcoal-grilled chicken breast cubes marinated overnight in cream, cream cheese, white pepper, and green cardamom.",
    imageUrl: "/images/menu/bbq.svg",
    category: "BBQ & Tandoor",
    pricePkrByLocation: { gulberg: 1690, dha: 1750 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: BBQ_MODIFIERS,
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "lahori-chicken-tikka",
    slug: "lahori-chicken-tikka",
    name: "Charcoal Chicken Tikka (Quarter)",
    description:
      "Flame-charred chicken leg or breast marinated in Kashmiri chili, yogurt, lemon juice, and smoky tandoori spices.",
    imageUrl: "/images/menu/bbq.svg",
    category: "BBQ & Tandoor",
    pricePkrByLocation: { gulberg: 980, dha: 1020 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: BBQ_MODIFIERS,
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "beef-seekh-kabab",
    slug: "beef-seekh-kabab",
    name: "Gola & Seekh Kabab (4 Skewers)",
    description:
      "Hand-minced beef blended with charred onions, fresh mint, green chilies, and toasted coriander, skewered over glowing coals.",
    imageUrl: "/images/menu/bbq.svg",
    category: "BBQ & Tandoor",
    pricePkrByLocation: { gulberg: 1550, dha: 1590 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: BBQ_MODIFIERS,
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "peshawari-chapli-kabab",
    slug: "peshawari-chapli-kabab",
    name: "Peshawari Chapli Kabab (2 Pcs)",
    description:
      "Pan-seared spiced beef patties studded with crushed pomegranate seeds, tomato slices, and coarse coriander.",
    imageUrl: "/images/menu/bbq.svg",
    category: "BBQ & Tandoor",
    pricePkrByLocation: { gulberg: 1490, dha: 1490 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: BBQ_MODIFIERS,
    dietaryTags: ["Halal"],
  },
  {
    id: "charcoal-mutton-chops",
    slug: "charcoal-mutton-chops",
    name: "Tandoori Mutton Chops",
    description:
      "Prime rack chops marinated with raw papaya, hung yogurt, ginger, and mace, kissed by charcoal smoke.",
    imageUrl: "/images/menu/bbq.svg",
    category: "BBQ & Tandoor",
    pricePkrByLocation: { gulberg: 3250, dha: 3350 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: true },
    modifiers: BBQ_MODIFIERS,
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "shahi-mixed-grill",
    slug: "shahi-mixed-grill",
    name: "Shahi Darbar Mixed Grill",
    description:
      "Sizzling platter of Chicken Malai Boti, Reshmi Kabab, Beef Seekh Kabab, and Mutton Chops served over charred onions.",
    imageUrl: "/images/menu/bbq.svg",
    category: "BBQ & Tandoor",
    pricePkrByLocation: { gulberg: 3850, dha: 3950 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: false },
    modifiers: BBQ_MODIFIERS,
    dietaryTags: ["Halal", "Gluten-Free"],
  },

  // -------------------- NIHARI, HALEEM & SPECIALS (3) --------------------
  {
    id: "lahori-nalli-nihari",
    slug: "lahori-nalli-nihari",
    name: "Slow-Simmered Nalli Nihari",
    description:
      "Beef shank simmered overnight in 18 whole spices and roasted bone marrow, finished with ginger, green chilies, and lemon.",
    imageUrl: "/images/menu/nihari.svg",
    category: "Nihari & Specials",
    pricePkrByLocation: { gulberg: 2450, dha: 2450 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: karahiHandiModifiers("beef"),
    dietaryTags: ["Halal"],
  },
  {
    id: "shahi-mutton-kunna",
    slug: "shahi-mutton-kunna",
    name: "Chinioti Mutton Kunna",
    description:
      "Earthenware-pot mutton shank braised in desi ghee, black cumin, saffron, and a silky slow-cooked gravy.",
    imageUrl: "/images/menu/nihari.svg",
    category: "Nihari & Specials",
    pricePkrByLocation: { gulberg: 2950, dha: 2950 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: karahiHandiModifiers("mutton"),
    dietaryTags: ["Halal"],
  },
  {
    id: "shahi-haleem",
    slug: "shahi-haleem",
    name: "Shahi Beef & Lentil Haleem",
    description:
      "Slow-beaten wheat, barley, lentils, and shredded beef topped with caramelized birista onions, cilantro, and chaat masala.",
    imageUrl: "/images/menu/nihari.svg",
    category: "Nihari & Specials",
    pricePkrByLocation: { gulberg: 1350, dha: 1390 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [SPICE_LEVEL_GROUP, FIRST_SIDE_GROUP],
    dietaryTags: ["Halal"],
  },

  // -------------------- BIRYANI & PULAO (4) --------------------
  {
    id: "chicken-dum-biryani",
    slug: "chicken-dum-biryani",
    name: "Chicken Dum Biryani",
    description:
      "Aged sella basmati layered with spiced chicken, saffron milk, mint, and fried onions, sealed under dough steam and served with raita.",
    imageUrl: "/images/menu/biryani.svg",
    category: "Biryani & Pulao",
    pricePkrByLocation: { gulberg: 1450, dha: 1490 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [SPICE_LEVEL_GROUP, BIRYANI_REMOVAL_GROUP],
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "mutton-yakhni-pulao",
    slug: "mutton-yakhni-pulao",
    name: "Lahori Mutton Yakhni Pulao",
    description:
      "Fragrant basmati rice cooked in slow-extracted mutton bone broth with whole garam masala, garlic, and tender goat pieces.",
    imageUrl: "/images/menu/biryani.svg",
    category: "Biryani & Pulao",
    pricePkrByLocation: { gulberg: 2250, dha: 2350 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: true },
    modifiers: [SPICE_LEVEL_GROUP],
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "matka-mutton-biryani",
    slug: "matka-mutton-biryani",
    name: "Matka Mutton Biryani",
    description:
      "Clay-pot dum biryani with bone-in mutton, aloobukhara plums, caramelized shallots, and aromatic kewra essence.",
    imageUrl: "/images/menu/biryani.svg",
    category: "Biryani & Pulao",
    pricePkrByLocation: { gulberg: 2450, dha: 2490 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [SPICE_LEVEL_GROUP, BIRYANI_REMOVAL_GROUP],
    dietaryTags: ["Halal", "Gluten-Free"],
  },
  {
    id: "subz-zafrani-biryani",
    slug: "subz-zafrani-biryani",
    name: "Subz Zafrani Biryani",
    description:
      "Seasonal vegetables and paneer cubes slow-steamed with saffron-infused basmati rice, mint, and toasted cashews.",
    imageUrl: "/images/menu/biryani.svg",
    category: "Biryani & Pulao",
    pricePkrByLocation: { gulberg: 1290, dha: 1290 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [SPICE_LEVEL_GROUP, BIRYANI_REMOVAL_GROUP],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },

  // -------------------- SABZI & DAAL (4) --------------------
  {
    id: "daal-makhani-tadka",
    slug: "daal-makhani-tadka",
    name: "24-Hour Daal Makhani",
    description:
      "Whole black urad lentils simmered overnight over charcoal embers with tomatoes, butter, and a smoky desi-ghee tadka.",
    imageUrl: "/images/menu/daal.svg",
    category: "Sabzi & Daal",
    pricePkrByLocation: { gulberg: 1250, dha: 1290 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: false },
    modifiers: [SPICE_LEVEL_GROUP, FIRST_SIDE_GROUP],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "lahori-palak-paneer",
    slug: "lahori-palak-paneer",
    name: "Palak Paneer",
    description:
      "House-pressed cottage cheese cubes folded into spiced mustard-and-spinach greens finished with browned garlic.",
    imageUrl: "/images/menu/daal.svg",
    category: "Sabzi & Daal",
    pricePkrByLocation: { gulberg: 1450, dha: 1450 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: karahiHandiModifiers("paneer"),
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "paneer-karahi",
    slug: "paneer-karahi",
    name: "Lahori Paneer Karahi",
    description:
      "Charred paneer tossed with bell peppers, vine tomatoes, crushed coriander, and dried red chilies in a hot iron wok.",
    imageUrl: "/images/menu/daal.svg",
    category: "Sabzi & Daal",
    pricePkrByLocation: { gulberg: 1550, dha: 1550 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: karahiHandiModifiers("paneer"),
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "lahori-chana-masala",
    slug: "lahori-chana-masala",
    name: "Lahori Murgh-Chana Style Masala",
    nameByLocation: { dha: "Lahori Chana Masala" },
    description:
      "Slow-cooked white chickpeas in roasted black-pepper and cardamom gravy (vegetarian style).",
    imageUrl: "/images/menu/daal.svg",
    category: "Sabzi & Daal",
    pricePkrByLocation: { gulberg: 1150, dha: 1150 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [SPICE_LEVEL_GROUP, FIRST_SIDE_GROUP],
    dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
  },

  // -------------------- TANDOORI BREADS (5) --------------------
  {
    id: "roghani-naan",
    slug: "roghani-naan",
    name: "Roghani Naan",
    description:
      "Classic Lahori clay-oven naan brushed with clarified butter and toasted white sesame seeds.",
    imageUrl: "/images/menu/breads.svg",
    category: "Tandoori Breads",
    pricePkrByLocation: { gulberg: 180, dha: 190 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },
  {
    id: "garlic-kalonji-naan",
    slug: "garlic-kalonji-naan",
    name: "Garlic & Kalonji Naan",
    description:
      "Hand-stretched tandoori naan topped with roasted garlic, nigella seeds, fresh cilantro, and butter.",
    imageUrl: "/images/menu/breads.svg",
    category: "Tandoori Breads",
    pricePkrByLocation: { gulberg: 260, dha: 280 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },
  {
    id: "khamiri-roti",
    slug: "khamiri-roti",
    name: "Tandoori Khamiri Roti",
    description:
      "Soft, naturally fermented whole-wheat flatbread baked against the hot clay walls of the tandoor — ideal with Nihari.",
    imageUrl: "/images/menu/breads.svg",
    category: "Tandoori Breads",
    pricePkrByLocation: { gulberg: 150, dha: 150 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Vegan"],
  },
  {
    id: "qeema-naan",
    slug: "qeema-naan",
    name: "Spiced Mutton Qeema Naan",
    description:
      "Crispy tandoori naan stuffed with spiced minced mutton, fresh green chilies, and chopped coriander.",
    imageUrl: "/images/menu/breads.svg",
    category: "Tandoori Breads",
    pricePkrByLocation: { gulberg: 650, dha: 690 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Halal"],
  },
  {
    id: "laccha-paratha",
    slug: "laccha-paratha",
    name: "Desi Ghee Laccha Paratha",
    description:
      "Flaky multi-layered whole-wheat paratha crisped in pure desi ghee.",
    imageUrl: "/images/menu/breads.svg",
    category: "Tandoori Breads",
    pricePkrByLocation: { gulberg: 290, dha: 290 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },

  // -------------------- SIDES & CHUTNEYS (4) --------------------
  {
    id: "zeera-basmati-rice",
    slug: "zeera-basmati-rice",
    name: "Zeera Basmati Rice",
    description: "Long-grain Pakistani basmati steamed with roasted cumin seeds and bay leaf.",
    imageUrl: "/images/menu/biryani.svg",
    category: "Sides & Salads",
    pricePkrByLocation: { gulberg: 490, dha: 490 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
  },
  {
    id: "kachumber-salad",
    slug: "kachumber-salad",
    name: "Fresh Kachumber Salad",
    description: "Finely diced cucumber, vine tomato, red onion, fresh mint, and lemon-chaat dressing.",
    imageUrl: "/images/menu/starters.svg",
    category: "Sides & Salads",
    pricePkrByLocation: { gulberg: 350, dha: 350 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
  },
  {
    id: "zeera-podina-raita",
    slug: "zeera-podina-raita",
    name: "Zeera & Podina Raita",
    description: "Chilled whipped yogurt whisked with garden mint, roasted cumin, and cucumber.",
    imageUrl: "/images/menu/starters.svg",
    category: "Chutneys & Raita",
    pricePkrByLocation: { gulberg: 250, dha: 250 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "imli-aloobukhara-chutney",
    slug: "imli-aloobukhara-chutney",
    name: "Imli & Aloobukhara Chutney",
    description: "House-reduced sweet-tangy tamarind and dried plum chutney.",
    imageUrl: "/images/menu/starters.svg",
    category: "Chutneys & Raita",
    pricePkrByLocation: { gulberg: 180, dha: 180 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
  },

  // -------------------- FAMILY DASTARKHWAN PLATTERS (3) --------------------
  {
    id: "lahori-family-dastarkhwan",
    slug: "lahori-family-dastarkhwan",
    name: "Lahori Family Dastarkhwan (Serves 4 to 6)",
    description:
      "Full Chicken Karahi, 4 Seekh Kababs, Chicken Malai Boti, Chicken Dum Biryani, 6 Roghani Naans, Raita, and Kachumber Salad.",
    imageUrl: "/images/menu/platters.svg",
    category: "Family Platters",
    pricePkrByLocation: { gulberg: 8950, dha: 9250 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: PLATTER_MODIFIERS,
    notEligibleForPoints: true,
    dietaryTags: ["Halal"],
  },
  {
    id: "royal-mutton-karahi-platter",
    slug: "royal-mutton-karahi-platter",
    name: "Royal Mutton Karahi Feast (Serves 4 to 6)",
    description:
      "1 kg Lahori Mutton Karahi, Mutton Yakhni Pulao, 6 Garlic & Roghani Naans, and Fresh Kachumber Salad.",
    imageUrl: "/images/menu/platters.svg",
    category: "Family Platters",
    pricePkrByLocation: { gulberg: 10950, dha: 11250 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: PLATTER_MODIFIERS,
    notEligibleForPoints: true,
    dietaryTags: ["Halal"],
  },
  {
    id: "bbq-mehfil-platter",
    slug: "bbq-mehfil-platter",
    name: "BBQ Mehfil Platter (Serves 4 to 6)",
    description:
      "Charcoal assortment of Malai Boti, Chicken Tikka, Beef Seekh Kabab, Chapli Kabab, 6 Naans, Imli Chutney, and Raita.",
    imageUrl: "/images/menu/platters.svg",
    category: "Family Platters",
    pricePkrByLocation: { gulberg: 8450, dha: 8650 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: PLATTER_MODIFIERS,
    notEligibleForPoints: true,
    dietaryTags: ["Halal"],
  },

  // -------------------- KIDS MEALS (2, no images — preserved card layout) --------------------
  {
    id: "kids-malai-boti-bites",
    slug: "kids-malai-boti-bites",
    name: "Junior Malai Boti & Fries",
    nameByLocation: { dha: "Kids Mild Malai Boti Meal" },
    description:
      "Mildly spiced creamy grilled chicken skewers served with crispy fries and choice of dip & drink.",
    category: "Kids Meals",
    pricePkrByLocation: { gulberg: 950, dha: 950 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: KIDS_MEAL_MODIFIERS,
    dietaryTags: ["Halal"],
  },
  {
    id: "kids-butter-chicken-bowl",
    slug: "kids-butter-chicken-bowl",
    name: "Junior Makhani Chicken & Rice",
    nameByLocation: { dha: "Kids Butter Chicken Bowl" },
    description:
      "Gentle creamy tomato chicken over fragrant basmati rice with mini naan triangles.",
    category: "Kids Meals",
    pricePkrByLocation: { gulberg: 920, dha: 920 },
    hasVariablePrice: true,
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: KIDS_MEAL_MODIFIERS,
    dietaryTags: ["Halal"],
  },

  // -------------------- MITHAI & DESSERTS (3) --------------------
  {
    id: "shahi-tukray",
    slug: "shahi-tukray",
    name: "Shahi Tukray",
    description:
      "Ghee-crisped brioche steeped in saffron-cardamom rabri milk and crowned with silver leaf, pistachios, and almonds.",
    imageUrl: "/images/menu/desserts.svg",
    category: "Mithai & Desserts",
    pricePkrByLocation: { gulberg: 750, dha: 790 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },
  {
    id: "matka-kheer",
    slug: "matka-kheer",
    name: "Clay-Pot Zafrani Kheer",
    description:
      "Slow-reduced milk and crushed basmati rice pudding set in unglazed clay matkas with green cardamom and roasted pistachios.",
    imageUrl: "/images/menu/desserts.svg",
    category: "Mithai & Desserts",
    pricePkrByLocation: { gulberg: 620, dha: 650 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "hot-gulab-jamun",
    slug: "hot-gulab-jamun",
    name: "Warm Gulab Jamun (3 Pcs)",
    description:
      "Golden khoya dumplings poached in warm rosewater and cardamom syrup, garnished with crushed pistachios.",
    imageUrl: "/images/menu/desserts.svg",
    category: "Mithai & Desserts",
    pricePkrByLocation: { gulberg: 550, dha: 550 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian"],
  },

  // -------------------- CHAI, LASSI & SHARBAT (5) --------------------
  {
    id: "lahori-sweet-lassi",
    slug: "lahori-sweet-lassi",
    name: "Lahori Pede Wali Sweet Lassi",
    description:
      "Thick, hand-churned yogurt lassi crowned with fresh clotted malai cream and a hint of rosewater.",
    imageUrl: "/images/menu/drinks.svg",
    category: "Chai, Lassi & Sharbat",
    pricePkrByLocation: { gulberg: 490, dha: 490 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "multani-mango-lassi",
    slug: "multani-mango-lassi",
    name: "Chaunsa Mango Lassi",
    description:
      "Chilled velvety yogurt blended with sweet Pakistani Chaunsa mango puree and cardamom.",
    imageUrl: "/images/menu/drinks.svg",
    category: "Chai, Lassi & Sharbat",
    pricePkrByLocation: { gulberg: 580, dha: 590 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "karak-doodh-patti",
    slug: "karak-doodh-patti",
    name: "Karak Doodh Patti Chai",
    description:
      "Strong Assam tea leaves simmered slowly in full-cream milk with crushed green cardamom.",
    imageUrl: "/images/menu/drinks.svg",
    category: "Chai, Lassi & Sharbat",
    pricePkrByLocation: { gulberg: 320, dha: 320 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "kashmiri-pink-chai",
    slug: "kashmiri-pink-chai",
    name: "Kashmiri Gulabi Chai",
    description:
      "Velvety rose-tinted green tea simmered with star anise, cardamom, and crushed almonds & pistachios.",
    imageUrl: "/images/menu/drinks.svg",
    category: "Chai, Lassi & Sharbat",
    pricePkrByLocation: { gulberg: 420, dha: 450 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },
  {
    id: "shahi-saffron-badam-milk",
    slug: "shahi-saffron-badam-milk",
    name: "Chilled Zafrani Badam Sharbat",
    description:
      "Almond milk steeped with saffron strands, crushed green cardamom, and basil seeds (tukh malanga).",
    imageUrl: "/images/menu/drinks.svg",
    category: "Chai, Lassi & Sharbat",
    pricePkrByLocation: { gulberg: 540, dha: 540 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Gluten-Free"],
  },

  // -------------------- BOTANICAL COOLERS (ZERO PROOF) (3) --------------------
  {
    id: "mint-margarita-lahori",
    slug: "mint-margarita-lahori",
    name: "Lahori Mint Margarita",
    description:
      "Crushed garden mint, fresh lime juice, black salt, and sparkling soda blended over crushed ice.",
    imageUrl: "/images/menu/coolers.svg",
    category: "Botanical Coolers",
    pricePkrByLocation: { gulberg: 490, dha: 520 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: true, dha: true },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
  },
  {
    id: "imli-jeera-fizz",
    slug: "imli-jeera-fizz",
    name: "Imli & Roasted Jeera Fizz",
    description:
      "Tangy tamarind nectar, roasted cumin, and jaggery topped with chilled soda water and a kala namak rim.",
    imageUrl: "/images/menu/coolers.svg",
    category: "Botanical Coolers",
    pricePkrByLocation: { gulberg: 480, dha: 480 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
  },
  {
    id: "rose-falsa-cooler",
    slug: "rose-falsa-cooler",
    name: "Rose & Falsa Berry Cooler",
    description:
      "Seasonal tart falsa berry and Damascus rose reduction shaken with fresh lime over ice.",
    imageUrl: "/images/menu/coolers.svg",
    category: "Botanical Coolers",
    pricePkrByLocation: { gulberg: 520, dha: 520 },
    availableByLocation: { gulberg: true, dha: true },
    mostOrderedByLocation: { gulberg: false, dha: false },
    modifiers: [],
    dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
  },
];

export const DEFAULT_MENU_CONFIG: MenuConfig = {
  categoriesByLocation: {
    gulberg: [
      "Most ordered",
      "Starters & Chaat",
      "Karahi & Handi",
      "BBQ & Tandoor",
      "Nihari & Specials",
      "Biryani & Pulao",
      "Sabzi & Daal",
      "Tandoori Breads",
      "Sides & Salads",
      "Chutneys & Raita",
      "Family Platters",
      "Kids Meals",
      "Mithai & Desserts",
      "Chai, Lassi & Sharbat",
      "Botanical Coolers",
    ],
    dha: [
      "Most ordered",
      "Starters & Chaat",
      "BBQ & Tandoor",
      "Karahi & Handi",
      "Nihari & Specials",
      "Biryani & Pulao",
      "Sabzi & Daal",
      "Tandoori Breads",
      "Sides & Salads",
      "Chutneys & Raita",
      "Kids Meals",
      "Mithai & Desserts",
      "Chai, Lassi & Sharbat",
      "Botanical Coolers",
      "Family Platters",
    ],
  },
  categorySubtitles: {
    "Karahi & Handi": "Wok-seared over high flame in pure desi ghee & vine tomatoes.",
    "BBQ & Tandoor": "100% Zabiha Halal cuts marinated overnight and grilled over glowing charcoal.",
  },
  items: MENU_ITEMS,
};
