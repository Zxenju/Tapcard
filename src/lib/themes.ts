export interface ColorCombo {
  id: string;
  name: string;
  themeColor: string;
  bgColor: string;
}

export interface MonthlyTheme {
  id: string;
  month: number; // 1 = Jan ... 12 = Dec
  monthLabel: string;
  name: string;
  badge: string;
  themeColor: string;
  bgColor: string;
  accentKind:
    | "fireworks"
    | "hearts"
    | "clover"
    | "blossom"
    | "sun"
    | "prism"
    | "stars"
    | "sunset"
    | "leaves"
    | "spooky"
    | "harvest"
    | "christmas";
}

export const CURATED_COLOR_COMBOS: ColorCombo[] = [
  {
    id: "classic-slate",
    name: "Classic Slate",
    themeColor: "#111827",
    bgColor: "#ffffff",
  },
  {
    id: "ocean-cobalt",
    name: "Ocean Cobalt",
    themeColor: "#2563eb",
    bgColor: "#f8fafc",
  },
  {
    id: "emerald-obsidian",
    name: "Emerald Night",
    themeColor: "#10b981",
    bgColor: "#0f172a",
  },
  {
    id: "espresso-cream",
    name: "Espresso Cream",
    themeColor: "#78350f",
    bgColor: "#fffbeb",
  },
  {
    id: "violet-studio",
    name: "Violet Studio",
    themeColor: "#7c3aed",
    bgColor: "#faf5ff",
  },
  {
    id: "rose-noir",
    name: "Rose Noir",
    themeColor: "#f43f5e",
    bgColor: "#18181b",
  },
  {
    id: "mint-forest",
    name: "Mint Forest",
    themeColor: "#059669",
    bgColor: "#ecfdf5",
  },
  {
    id: "gold-midnight",
    name: "Midnight Gold",
    themeColor: "#f59e0b",
    bgColor: "#111827",
  },
];

export const MONTHLY_THEMES: MonthlyTheme[] = [
  {
    id: "jan-new-year",
    month: 1,
    monthLabel: "Jan",
    name: "New Year Spark",
    badge: "New Year",
    themeColor: "#ca8a04",
    bgColor: "#0f172a",
    accentKind: "fireworks",
  },
  {
    id: "feb-valentines",
    month: 2,
    monthLabel: "Feb",
    name: "Valentine Rose",
    badge: "Valentine's",
    themeColor: "#e11d48",
    bgColor: "#fff1f2",
    accentKind: "hearts",
  },
  {
    id: "mar-st-patricks",
    month: 3,
    monthLabel: "Mar",
    name: "Emerald Clover",
    badge: "St. Patrick's",
    themeColor: "#15803d",
    bgColor: "#f0fdf4",
    accentKind: "clover",
  },
  {
    id: "apr-sakura",
    month: 4,
    monthLabel: "Apr",
    name: "Sakura Bloom",
    badge: "Spring",
    themeColor: "#db2777",
    bgColor: "#fdf2f8",
    accentKind: "blossom",
  },
  {
    id: "may-sunshine",
    month: 5,
    monthLabel: "May",
    name: "Golden Meadow",
    badge: "May Sun",
    themeColor: "#d97706",
    bgColor: "#fefce8",
    accentKind: "sun",
  },
  {
    id: "jun-solstice",
    month: 6,
    monthLabel: "Jun",
    name: "Summer Prism",
    badge: "Pride / Solstice",
    themeColor: "#7c3aed",
    bgColor: "#f5f3ff",
    accentKind: "prism",
  },
  {
    id: "jul-starlight",
    month: 7,
    monthLabel: "Jul",
    name: "Midnight Stars",
    badge: "July Skies",
    themeColor: "#1d4ed8",
    bgColor: "#eff6ff",
    accentKind: "stars",
  },
  {
    id: "aug-sunset",
    month: 8,
    monthLabel: "Aug",
    name: "Coral Sunset",
    badge: "Late Summer",
    themeColor: "#ea580c",
    bgColor: "#fff7ed",
    accentKind: "sunset",
  },
  {
    id: "sep-autumn",
    month: 9,
    monthLabel: "Sep",
    name: "Autumn Maple",
    badge: "Equinox",
    themeColor: "#b45309",
    bgColor: "#fef3c7",
    accentKind: "leaves",
  },
  {
    id: "oct-halloween",
    month: 10,
    monthLabel: "Oct",
    name: "Spooky Midnight",
    badge: "Halloween",
    themeColor: "#f97316",
    bgColor: "#18181b",
    accentKind: "spooky",
  },
  {
    id: "nov-harvest",
    month: 11,
    monthLabel: "Nov",
    name: "Harvest Spice",
    badge: "Thanksgiving",
    themeColor: "#9a3412",
    bgColor: "#fffbeb",
    accentKind: "harvest",
  },
  {
    id: "dec-christmas",
    month: 12,
    monthLabel: "Dec",
    name: "Christmas Festive",
    badge: "Christmas",
    themeColor: "#b91c1c",
    bgColor: "#fef2f2",
    accentKind: "christmas",
  },
];

/**
 * Matches a saved (themeColor, bgColor) pair to a monthly theme so seasonal
 * banner decorations automatically render on public cards without extra DB columns.
 */
export function matchMonthlyTheme(
  themeColor: string,
  bgColor: string
): MonthlyTheme | null {
  const t = themeColor.trim().toLowerCase();
  const b = bgColor.trim().toLowerCase();
  return (
    MONTHLY_THEMES.find(
      (item) =>
        item.themeColor.toLowerCase() === t && item.bgColor.toLowerCase() === b
    ) ?? null
  );
}
