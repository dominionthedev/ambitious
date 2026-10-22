import type { Project } from "@/data/projects";

export type Accent = Project["accent"];

// Catppuccin Mocha in hex — used where CSS variables cannot reach (exported SVG/PNG artwork).
export const ctp = {
  crust: "#11111b",
  mantle: "#181825",
  base: "#1e1e2e",
  surface0: "#313244",
  overlay0: "#6c7086",
  text: "#cdd6f4",
  subtext: "#a6adc8",
  mauve: "#cba6f7",
  peach: "#fab387",
  teal: "#94e2d5",
  sky: "#89dceb",
  pink: "#f5c2e7",
  green: "#a6e3a1",
  yellow: "#f9e2af",
  red: "#f38ba8",
  lavender: "#b4befe",
} as const;

export const accents: Accent[] = ["mauve", "peach", "teal", "sky", "pink", "green", "yellow", "red", "lavender"];
