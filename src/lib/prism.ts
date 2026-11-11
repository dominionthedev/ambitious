import { z } from "zod";
import { accents, normalizeAccent, type Accent } from "@/lib/palette";

export const pursuitKinds = ["project", "product", "theory", "writing", "experiment", "goal", "idea"] as const;
export const pursuitStages = ["idea", "building", "preview", "beta", "released"] as const;
export const atelierTemplates = ["atmosphere", "editorial", "minimal"] as const;

const link = z.string().trim().max(2000).refine((value) => !value || /^https:\/\//.test(value), "Use an https:// URL.");
const optionalDate = z.string().trim().refine((value) => !value || !Number.isNaN(Date.parse(value)), "Choose a valid release date.");

export const atelierSchema = z.object({
  handle: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{2,29}$/, "Use 3–30 lowercase letters, numbers or hyphens."),
  name: z.string().trim().min(1).max(80),
  bio: z.string().max(1000),
  accent: z.enum(accents),
  template: z.enum(atelierTemplates),
  logo_url: link,
  motion: z.enum(["slow", "reduced"]),
});

export const pursuitSchema = z.object({
  id: z.string().uuid().optional(),
  world_id: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  tagline: z.string().max(160),
  description: z.string().max(10000),
  stack: z.array(z.string().max(40)).max(12),
  accent: z.enum(accents),
  kind: z.enum(pursuitKinds),
  stage: z.enum(pursuitStages),
  release_at: optionalDate,
  milestone_label: z.string().max(120),
  preview_url: link,
  logo_url: link,
  github_url: link.refine((value) => !value || /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(value), "Use a GitHub repository URL."),
  site_url: link,
});

export type Pursuit = {
  id: string;
  world_id: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  accent: Accent;
  kind: (typeof pursuitKinds)[number];
  stage: (typeof pursuitStages)[number];
  release_at: string | null;
  milestone_label: string;
  preview_url: string;
  logo_url: string;
  github_url: string;
  site_url: string;
  handle: string;
};

export type Atelier = {
  id: string;
  handle: string;
  name: string;
  bio: string;
  accent: Accent;
  owner_id: string;
  template: (typeof atelierTemplates)[number];
  logo_url: string;
  motion: "slow" | "reduced";
};

export function normalizePursuit(value: Omit<Pursuit, "accent" | "kind" | "stage"> & { accent: string; kind: string; stage: string }): Pursuit {
  return {
    ...value,
    accent: normalizeAccent(value.accent),
    kind: pursuitKinds.includes(value.kind as Pursuit["kind"]) ? (value.kind as Pursuit["kind"]) : "project",
    stage: pursuitStages.includes(value.stage as Pursuit["stage"]) ? (value.stage as Pursuit["stage"]) : "building",
  };
}

export function normalizeAtelier(value: Omit<Atelier, "accent" | "template" | "motion"> & { accent: string; template: string; motion: string }): Atelier {
  return {
    ...value,
    accent: normalizeAccent(value.accent),
    template: atelierTemplates.includes(value.template as Atelier["template"]) ? (value.template as Atelier["template"]) : "atmosphere",
    motion: value.motion === "reduced" ? "reduced" : "slow",
  };
}

// Kept as small aliases while the database retains its original internal table names.
export const worldSchema = atelierSchema;
export const productSchema = pursuitSchema;

export const meta = (title: string, description: string) => ({
  meta: [
    { title: `${title} — Ambitious` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Ambitious` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
