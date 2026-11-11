export const accents = ["cyan", "rose", "amber", "violet", "verdant", "azure"] as const;
export type Accent = (typeof accents)[number];

// Hex values are used only inside exported SVG artwork, where CSS variables cannot reach.
export const tones: Record<Accent, string> = {
  cyan: "#8ce8dc",
  rose: "#e68abf",
  amber: "#e8c88f",
  violet: "#b8a4e8",
  verdant: "#a6d9a8",
  azure: "#91bce8",
};

export const artworkTones = {
  crust: "#091216",
  mantle: "#101c21",
  base: "#14252a",
  surface: "#1d3439",
  text: "#eaf5f1",
  subtext: "#a2b9b8",
} as const;

const legacyAccents: Record<string, Accent> = {
  mauve: "violet",
  peach: "amber",
  teal: "cyan",
  sky: "azure",
  pink: "rose",
  green: "verdant",
  yellow: "amber",
  red: "rose",
  lavender: "violet",
};

export function normalizeAccent(value: string): Accent {
  return accents.includes(value as Accent) ? (value as Accent) : (legacyAccents[value] ?? "cyan");
}
