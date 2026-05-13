export type PlaceLocation = {
  address: string;
  lat: number;
  lng: number;
  source?: "sample" | "search" | "pin" | "fallback";
};

export type VibeMode = "mild" | "spicy" | "unhinged";

export type VibeSignal = {
  label: string;
  value: string;
  tone: "street" | "business" | "review" | "omen";
};

export type VibeReceipt = {
  title: string;
  text: string;
};

export type VibeResult = {
  verdict: string;
  sentence: string;
  confidence: number;
  roastLevel: number;
  mode: VibeMode;
  caseNumber: string;
  municipalCharge: string;
  badges: string[];
  signals: VibeSignal[];
  receipts: VibeReceipt[];
  businesses: string[];
  reviewThemes: string[];
};

type VibeRequest = PlaceLocation & {
  mode?: VibeMode;
  reroll?: number;
};

type Archetype = {
  verdict: string;
  cue: string;
  charge: string;
  businesses: string[];
  reviewThemes: string[];
  ingredients: string[];
  badges: string[];
};

const archetypes: Archetype[] = [
  {
    verdict: "Post-Cool Optimism",
    cue: "painted bike lanes, renovated brick, and one mural with venture-backed confidence",
    charge: "performing brunch in a mixed-use corridor without a permit",
    businesses: [
      "tinned-fish wine bar",
      "pilates studio with a human name",
      "natural deodorant boutique",
    ],
    reviewThemes: [
      "staff is nice but the stools are punitive",
      "parking gets mentioned like a family trauma",
    ],
    ingredients: [
      "cold brew diplomacy",
      "rent-stabilized nostalgia",
      "soft-launch restaurants",
      "a dog bakery with better lighting than your apartment",
    ],
    badges: ["brunch fugitive", "mural-funded", "oat-milk adjacent"],
  },
  {
    verdict: "Suburban Premium Anxiety",
    cue: "fresh asphalt, tasteful planters, and SUVs parked like each one has a podcast sponsor",
    charge: "using school district rankings as an emotional support object",
    businesses: [
      "artisan pet supply",
      "urgent care with spa lighting",
      "taco place charging steakhouse prices",
    ],
    reviewThemes: [
      "parents love the schools and fear the traffic",
      "everyone says it is quiet until 7:04 a.m.",
    ],
    ingredients: [
      "HOA PDFs",
      "youth soccer logistics",
      "candle stores named after virtues",
      "a cul-de-sac with main-character energy",
    ],
    badges: ["parking discourse", "beige menace", "youth-sports weather"],
  },
  {
    verdict: "Academic Main Character Syndrome",
    cue: "crosswalk banners, student bikes, and benches designed for both studying and spiraling",
    charge: "hosting three identity crises per square block",
    businesses: [
      "used bookstore that knows too much",
      "ramen window",
      "coffee shop with thesis-level outlets",
    ],
    reviewThemes: [
      "great vibe if you can find a table",
      "prices assume someone else is paying tuition",
    ],
    ingredients: [
      "deadline panic",
      "reusable tote bags",
      "suspiciously confident sophomores",
      "coffee ordered by someone who says discourse aloud",
    ],
    badges: ["office-hours haunted", "tote economy", "ambient deadline"],
  },
  {
    verdict: "Historic Gift Shop Gravity",
    cue: "brick sidewalks, antique signage, and plaques doing emotional heavy lifting",
    charge: "weaponizing cobblestones for weekend foot traffic",
    businesses: [
      "candle shop",
      "ice cream parlor with a pun",
      "inn that smells like varnish and lavender",
    ],
    reviewThemes: [
      "cute for an afternoon",
      "every review contains hidden gem against its will",
    ],
    ingredients: [
      "maple samples",
      "weekend couples",
      "decorative barrels",
      "a ghost tour guide with theater-kid posture",
    ],
    badges: ["plaque pressure", "souvenir gravity", "horse-carriage coded"],
  },
  {
    verdict: "Warehouse Rebrand Fever",
    cue: "loading docks, black window frames, and string lights pretending to be urban planning",
    charge: "turning former light industry into a $19 sandwich habitat",
    businesses: [
      "third-wave roaster",
      "axe throwing venue",
      "brewery with an imperial stout named after zoning",
    ],
    reviewThemes: [
      "great for groups",
      "food trucks carry the whole emotional burden",
    ],
    ingredients: [
      "exposed ductwork",
      "corporate trivia nights",
      "one very loud courtyard",
      "a coworking lobby that smells like ambition and concrete",
    ],
    badges: ["string-light zoning", "brewery orbit", "industrial cosplay"],
  },
  {
    verdict: "Sun-Bleached Wellness Drift",
    cue: "palm shadows, white stucco, and boutiques arranged like the street is on a juice cleanse",
    charge: "charging resort fees to the concept of sidewalks",
    businesses: [
      "acai counter",
      "surf-adjacent clothing shop",
      "med spa with ocean vocabulary",
    ],
    reviewThemes: [
      "beautiful but expensive",
      "service depends on how linen your outfit is",
    ],
    ingredients: [
      "hydration discourse",
      "sun-faded money",
      "oat milk in a visor",
      "a boutique that only sells white pants and restraint",
    ],
    badges: ["linen tribunal", "juice-cleanse zoning", "SPF-dependent"],
  },
  {
    verdict: "Airport Hotel Liminality",
    cue: "wide roads, chain logos, and landscaping installed by someone trying to end a meeting",
    charge: "making every restaurant feel like a delayed connecting flight",
    businesses: [
      "conference-center steakhouse",
      "hotel bar with one brave fern",
      "printer-friendly cafe",
    ],
    reviewThemes: [
      "convenient for one night",
      "nobody came here on purpose but everyone appreciated the outlets",
    ],
    ingredients: [
      "shuttle schedules",
      "expense-account nachos",
      "fluorescent calm",
      "a lobby fountain with no legal identity",
    ],
    badges: ["layover aura", "expense-report cuisine", "outlet privilege"],
  },
];

const mildFrames = [
  "This place peaked in {year} and is now sustained by {a}, {b}, and people insisting the parking is not that bad.",
  "This neighborhood has the energy of {a} discovering {b} and immediately forming a committee about it.",
  "The vibe here is {a} with just enough {b} to make everyone pretend they are being spontaneous.",
];

const spicyFrames = [
  "This block looks like {a} won a grant, spent half on {b}, and called the rest community character.",
  "This place is what happens when {a} meets {b} and both decide the rent is a personality test.",
  "This neighborhood is a group chat between {a}, {b}, and one landlord who says artisanal too much.",
];

const unhingedFrames = [
  "This place was assembled in {year} by a zoning board that feared silence and trusted {a} with public money.",
  "The dominant civic emotion here is {a}, lightly misted with {b}, served at room temperature in a branded tote.",
  "This area has the confidence of {a}, the soul of {b}, and the walkability of an apology email.",
];

const years = ["2009", "2011", "2014", "2016", "2018", "2020", "last Thursday"];

const omens = [
  "a sandwich board using the word curated",
  "three people pretending a tiny patio is Europe",
  "a boutique candle named after a boundary issue",
  "a chalk sign that has seen venture capital",
  "public seating designed by someone suspicious of joy",
  "a line for coffee that is really a referendum on self-worth",
];

export function generateVibe(location: VibeRequest): VibeResult {
  const mode = location.mode ?? "spicy";
  const reroll = Number.isFinite(location.reroll) ? Number(location.reroll) : 0;
  const seedText = `${location.address}|${location.lat.toFixed(4)}|${location.lng.toFixed(4)}|${mode}|${reroll}`;
  const seed = hashText(seedText);
  const archetype = selectArchetype(location.address, seed);
  const year = pick(years, seed + 3);
  const first = pick(archetype.ingredients, seed + 9);
  const second = pick(
    archetypes[(seed + 2) % archetypes.length].ingredients,
    seed + 17,
  );
  const frame = pick(framesForMode(mode), seed + 29);
  const sentence = frame
    .replace("{year}", year)
    .replace("{a}", first)
    .replace("{b}", second);
  const confidence = 74 + (seed % 21);
  const roastLevel = Math.min(5, modeRoastBase(mode) + (seed % 3));
  const caseNumber = `VC-${Math.abs(Math.round(location.lat * 10))}-${Math.abs(Math.round(location.lng * 10))}-${(seed % 900) + 100}`;

  return {
    verdict: archetype.verdict,
    sentence,
    confidence,
    roastLevel,
    mode,
    caseNumber,
    municipalCharge: archetype.charge,
    businesses: archetype.businesses,
    reviewThemes: archetype.reviewThemes,
    badges: shuffle(archetype.badges, seed).slice(0, 3),
    receipts: [
      {
        title: "Street-view subpoena",
        text: archetype.cue,
      },
      {
        title: "Business-name evidence",
        text: pick(archetype.businesses, seed + 41),
      },
      {
        title: "Review-section witness",
        text: pick(archetype.reviewThemes, seed + 53),
      },
    ],
    signals: [
      {
        label: "Street View",
        value: archetype.cue,
        tone: "street",
      },
      {
        label: "Business names",
        value: archetype.businesses.join(", "),
        tone: "business",
      },
      {
        label: "Review mood",
        value: archetype.reviewThemes.join("; "),
        tone: "review",
      },
      {
        label: "Bad omen",
        value: pick(omens, seed + 71),
        tone: "omen",
      },
    ],
  };
}

function framesForMode(mode: VibeMode) {
  if (mode === "mild") {
    return mildFrames;
  }

  if (mode === "unhinged") {
    return unhingedFrames;
  }

  return spicyFrames;
}

function modeRoastBase(mode: VibeMode) {
  if (mode === "mild") {
    return 1;
  }

  if (mode === "unhinged") {
    return 4;
  }

  return 3;
}

function selectArchetype(address: string, seed: number) {
  const normalized = address.toLowerCase();

  if (
    matches(normalized, [
      "airport",
      "terminal",
      "lax",
      "jfk",
      "sfo",
      "ord",
      "dfw",
      "hotel circle",
    ])
  ) {
    return archetypes[6];
  }

  if (
    matches(normalized, [
      "college",
      "campus",
      "university",
      "berkeley",
      "ithaca",
      "ann arbor",
      "madison",
      "boulder",
    ])
  ) {
    return archetypes[2];
  }

  if (
    matches(normalized, [
      "beach",
      "shore",
      "santa monica",
      "miami",
      "malibu",
      "venice",
      "laguna",
    ])
  ) {
    return archetypes[5];
  }

  if (
    matches(normalized, [
      "old town",
      "main st",
      "main street",
      "village",
      "historic",
      "salem",
      "savannah",
    ])
  ) {
    return archetypes[3];
  }

  if (
    matches(normalized, [
      "warehouse",
      "industrial",
      "yard",
      "port",
      "arts district",
      "gowanus",
      "river north",
    ])
  ) {
    return archetypes[4];
  }

  if (
    matches(normalized, [
      "heights",
      "ridge",
      "suburb",
      "park",
      "plaza",
      "estate",
      "estates",
    ])
  ) {
    return archetypes[1];
  }

  if (
    matches(normalized, [
      "downtown",
      "midtown",
      "brooklyn",
      "williamsburg",
      "mission",
      "soho",
      "austin",
      "hayes",
    ])
  ) {
    return archetypes[0];
  }

  return archetypes[seed % archetypes.length];
}

function matches(value: string, needles: string[]) {
  return needles.some((needle) => value.includes(needle));
}

function pick<T>(items: T[], seed: number) {
  return items[Math.abs(seed) % items.length];
}

function shuffle<T>(items: T[], seed: number) {
  return [...items].sort((first, second) => {
    const firstHash = hashText(`${String(first)}-${seed}`);
    const secondHash = hashText(`${String(second)}-${seed}`);

    return firstHash - secondHash;
  });
}

function hashText(value: string) {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return Math.abs(hash >>> 0);
}
