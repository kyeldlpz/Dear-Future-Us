export type ContributionCategoryId =
  | "resolutions"
  | "future_self"
  | "career"
  | "financial"
  | "personal_growth"
  | "delulu"
  | "predictions"
  | "barkada_message"
  | "photos_memories"
  | "custom";

export type VisibilityMode = "private" | "shared" | "anonymous";

export type StationeryThemeId =
  | "parchment"
  | "sage-ruled"
  | "rose-postcard"
  | "gold-airmail"
  | "sand-linen";

export type JarThemeId =
  | "heirloom-apothecary"
  | "ball-mason"
  | "meadow-canister"
  | "amber-keepsake";

export type LifecycleStatus =
  | "draft"
  | "accepting"
  | "sealed"
  | "ready_to_open"
  | "opened"
  | "archived";

export type ReflectionOutcome =
  | "did_it"
  | "still_working"
  | "life_other_plans"
  | "changed_mind";

export interface CategoryMeta {
  id: ContributionCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  paperColor: string;
  paperAccent: string;
  inkColor: string;
  defaultVisibility: VisibilityMode;
  prompts: string[];
}

export const CONTRIBUTION_CATEGORIES: CategoryMeta[] = [
  {
    id: "resolutions",
    label: "New Year's Resolutions",
    shortLabel: "Resolutions",
    description: "Gentle promises, habits, and things you want to carry into 2027.",
    paperColor: "#F2E6D0",
    paperAccent: "#C6A66B",
    inkColor: "#384633",
    defaultVisibility: "shared",
    prompts: [
      "What's your biggest goal for 2027?",
      "What are you leaving behind in 2026?",
      "What small daily joy do you want to protect?",
    ],
  },
  {
    id: "future_self",
    label: "Letter to Future Self",
    shortLabel: "Future Self",
    description: "An honest note for the person you'll be on December 31, 2027.",
    paperColor: "#EFE3DF",
    paperAccent: "#C58B7C",
    inkColor: "#3D2B27",
    defaultVisibility: "private",
    prompts: [
      "What would you tell your future self?",
      "What's one thing you never want to forget about today?",
      "What are you quietly hoping works out?",
    ],
  },
  {
    id: "career",
    label: "Career Ambitions",
    shortLabel: "Career",
    description: "Promotions, pivots, craft goals, and projects you're claiming.",
    paperColor: "#DFE6DA",
    paperAccent: "#64785A",
    inkColor: "#263322",
    defaultVisibility: "shared",
    prompts: [
      "Anong career upgrade ang kine-claim mo?",
      "What skill do you want to be proud of by next December?",
      "What kind of work makes you feel alive right now?",
    ],
  },
  {
    id: "financial",
    label: "Financial Goals",
    shortLabel: "Money",
    description: "Savings milestones, peace of mind, and smart moves. Private by default.",
    paperColor: "#E8DFC8",
    paperAccent: "#9E844A",
    inkColor: "#38301E",
    defaultVisibility: "private",
    prompts: [
      "What financial milestone would make you exhale in relief?",
      "What's one money habit you're keeping in 2027?",
      "What are you saving up for that brings you joy?",
    ],
  },
  {
    id: "personal_growth",
    label: "Personal Growth",
    shortLabel: "Growth",
    description: "Boundaries, healing, curiosity, and becoming kinder to yourself.",
    paperColor: "#DCE3DD",
    paperAccent: "#4E6852",
    inkColor: "#243226",
    defaultVisibility: "shared",
    prompts: [
      "What do you hope changes about your life?",
      "What boundary are you proud to set this year?",
      "What version of yourself are you outgrowing?",
    ],
  },
  {
    id: "delulu",
    label: "Delulu Manifestations",
    shortLabel: "Delulu",
    description: "Shamelessly big dreams. Claim it, fold it, let the universe read it.",
    paperColor: "#F5DDD5",
    paperAccent: "#C58B7C",
    inkColor: "#4A2A22",
    defaultVisibility: "shared",
    prompts: [
      "What's your most delulu manifestation?",
      "If nothing could go wrong, what would happen to you in 2027?",
      "Plot twist of the year you're manifesting:",
    ],
  },
  {
    id: "predictions",
    label: "Predictions About 2027",
    shortLabel: "Predictions",
    description: "Wild guesses for yourself, pop culture, or the whole barkada.",
    paperColor: "#E5D5C3",
    paperAccent: "#9E7858",
    inkColor: "#3B2C20",
    defaultVisibility: "shared",
    prompts: [
      "What do you predict will happen to our barkada?",
      "One headline or plot twist you bet happens in 2027:",
      "Who's going to surprise everyone this year (with their consent)?",
    ],
  },
  {
    id: "barkada_message",
    label: "Messages to the Barkada",
    shortLabel: "Barkada",
    description: "Gratitude, inside jokes, and love letters to the group chat.",
    paperColor: "#E9D9C8",
    paperAccent: "#C6A66B",
    inkColor: "#384633",
    defaultVisibility: "shared",
    prompts: [
      "What should we finally do together?",
      "Thank you for surviving 2026 with me because...",
      "Favorite group memory from this year:",
    ],
  },
  {
    id: "photos_memories",
    label: "Photos & Memories",
    shortLabel: "Polaroid",
    description: "Attach a snapshot and write the story behind the frame.",
    paperColor: "#FAF6EE",
    paperAccent: "#D9BCA3",
    inkColor: "#384633",
    defaultVisibility: "shared",
    prompts: [
      "What's the story behind this photo?",
      "Who was there, and what did the moment feel like?",
    ],
  },
  {
    id: "custom",
    label: "Custom Note",
    shortLabel: "Freeform",
    description: "Blank stationery. Write whatever your heart wants to keep.",
    paperColor: "#F2EBDD",
    paperAccent: "#8B7D65",
    inkColor: "#2F2A22",
    defaultVisibility: "shared",
    prompts: [
      "What's one thing you never want to forget about today?",
      "Write freely — no rules here.",
    ],
  },
];

export const CATEGORY_MAP: Record<ContributionCategoryId, CategoryMeta> =
  CONTRIBUTION_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ContributionCategoryId, CategoryMeta>
  );

export const STATIONERY_THEMES: Array<{
  id: StationeryThemeId;
  name: string;
  bg: string;
  border: string;
  lines: string;
}> = [
  { id: "parchment", name: "Warm Parchment", bg: "#FAF4E8", border: "#D9BCA3", lines: "rgba(100,120,90,0.12)" },
  { id: "sage-ruled", name: "Sage Ruled", bg: "#EEF1E9", border: "#A6B59C", lines: "rgba(56,70,51,0.14)" },
  { id: "rose-postcard", name: "Dusty Rose Post", bg: "#F8ECE8", border: "#C58B7C", lines: "rgba(197,139,124,0.2)" },
  { id: "gold-airmail", name: "Gilded Airmail", bg: "#FBF6EA", border: "#C6A66B", lines: "rgba(198,166,107,0.2)" },
  { id: "sand-linen", name: "Sand Linen", bg: "#F2E7D8", border: "#C4A789", lines: "rgba(56,70,51,0.1)" },
];

export const JAR_THEMES: Array<{
  id: JarThemeId;
  name: string;
  subtitle: string;
  glassTint: string;
  lidColor: string;
  ribbonColor: string;
}> = [
  {
    id: "heirloom-apothecary",
    name: "Heirloom Apothecary",
    subtitle: "Sage glass & brass wax lid",
    glassTint: "rgba(218, 228, 212, 0.34)",
    lidColor: "#5C4A38",
    ribbonColor: "#C58B7C",
  },
  {
    id: "ball-mason",
    name: "Sunday Pantry Jar",
    subtitle: "Clear glass & muted gold clasp",
    glassTint: "rgba(247, 241, 229, 0.42)",
    lidColor: "#C6A66B",
    ribbonColor: "#64785A",
  },
  {
    id: "meadow-canister",
    name: "Botanical Canister",
    subtitle: "Forest-tinted glass & linen twine",
    glassTint: "rgba(182, 200, 173, 0.32)",
    lidColor: "#384633",
    ribbonColor: "#D9BCA3",
  },
  {
    id: "amber-keepsake",
    name: "Candlelight Amber",
    subtitle: "Warm sand glass & dusty rose seal",
    glassTint: "rgba(217, 188, 163, 0.36)",
    lidColor: "#8A5E4B",
    ribbonColor: "#C6A66B",
  },
];

export const REFLECTION_OUTCOMES: Array<{
  id: ReflectionOutcome;
  label: string;
  hint: string;
  tone: string;
}> = [
  { id: "did_it", label: "I Did It", hint: "Celebrate it loudly!", tone: "#64785A" },
  { id: "still_working", label: "Still Working On It", hint: "Progress counts.", tone: "#C6A66B" },
  { id: "life_other_plans", label: "Life Had Other Plans", hint: "Growth isn't linear.", tone: "#C58B7C" },
  { id: "changed_mind", label: "I Changed My Mind", hint: "Outgrowing old wants is wisdom.", tone: "#8B7D65" },
];

export const DEFAULT_TIMEZONE = "Asia/Manila";
// Default reveal date: December 31, 2027, 8:00 PM Manila time (UTC+8)
export const DEFAULT_REVEAL_ISO = "2027-12-31T12:00:00.000Z";
export const DEFAULT_CLOSES_ISO = "2027-01-31T15:59:59.000Z";

export const REACTION_EMOJIS = ["🥹", "🥂", "✨", "💚", "😂", "👏"];
