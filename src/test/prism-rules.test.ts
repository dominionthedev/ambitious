import { describe, it, expect } from "vitest";
import { atelierSchema, pursuitSchema } from "@/lib/prism";
import { normalizeAccent } from "@/lib/palette";

const atelier = { handle: "maker-one", name: "Maker", bio: "", accent: "cyan", template: "atmosphere", logo_url: "", motion: "slow" };
const pursuit = { world_id: "8f14e45f-ceea-4e7a-9f0e-2b5d3c1a7b6d", name: "Thing", tagline: "", description: "", stack: [], accent: "rose", kind: "theory", stage: "beta", release_at: "", milestone_label: "", preview_url: "", logo_url: "", github_url: "", site_url: "" };

describe("Ambitious rules", () => {
  it("no handle is reserved for a built-in showcase", () => {
    expect(atelierSchema.safeParse({ ...atelier, handle: "dominionthedev" }).success).toBe(true);
  });
  it("a Pursuit can be a theory in beta", () => {
    expect(pursuitSchema.safeParse(pursuit).success).toBe(true);
  });
  it("rejects unknown Pursuit stages", () => {
    expect(pursuitSchema.safeParse({ ...pursuit, stage: "shipped" }).success).toBe(false);
  });
  it("rejects non-https preview links", () => {
    expect(pursuitSchema.safeParse({ ...pursuit, preview_url: "http://x.dev" }).success).toBe(false);
  });
  it("maps old colours onto the new signature palette", () => {
    expect(normalizeAccent("mauve")).toBe("violet");
  });
});
