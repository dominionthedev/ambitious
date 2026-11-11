import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { atelierSchema, pursuitSchema, normalizeAtelier, normalizePursuit, type Atelier, type Pursuit } from "./prism";

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Ambitious is temporarily unavailable.");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const [ateliersResult, pursuitsResult] = await Promise.all([
    db.from("worlds").select("id,owner_id,handle,name,bio,accent,template,logo_url,motion,created_at").order("created_at", { ascending: false }).limit(200),
    db.from("products").select("id,world_id,name,tagline,description,stack,accent,kind,stage,release_at,milestone_label,preview_url,logo_url,github_url,site_url,created_at").order("created_at", { ascending: false }).limit(500),
  ]);
  if (ateliersResult.error || pursuitsResult.error) throw new Error("Could not load Ateliers. Please try again.");
  const ateliers = (ateliersResult.data ?? []).map((atelier) => normalizeAtelier(atelier));
  const pursuits: Pursuit[] = (pursuitsResult.data ?? []).map((pursuit) => normalizePursuit({
    ...pursuit,
    handle: ateliers.find((atelier) => atelier.id === pursuit.world_id)?.handle ?? "",
  }));
  return { ateliers, pursuits };
});

export const getAtelier = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: atelier, error } = await context.supabase.from("worlds").select("*").eq("owner_id", context.userId).maybeSingle();
  if (error) throw new Error(error.message);
  const { data: pursuits, error: pursuitError } = await context.supabase.from("products").select("*").eq("world_id", atelier?.id ?? "00000000-0000-0000-0000-000000000000").order("created_at", { ascending: false });
  if (pursuitError) throw new Error(pursuitError.message);
  const { data: saves, error: saveError } = await context.supabase.from("saved_projects").select("*").eq("user_id", context.userId);
  if (saveError) throw new Error(saveError.message);
  return {
    atelier: atelier ? normalizeAtelier(atelier) : null,
    pursuits: (pursuits ?? []).map((pursuit) => normalizePursuit({ ...pursuit, handle: atelier?.handle ?? "" })),
    saves: saves ?? [],
  };
});

export const saveAtelier = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((value) => atelierSchema.parse(value)).handler(async ({ data, context }) => {
  const { data: atelier, error } = await context.supabase.from("worlds").upsert({ ...data, owner_id: context.userId }, { onConflict: "owner_id" }).select().single();
  if (error) throw new Error(error.code === "23505" ? "That handle is already claimed." : error.message);
  return normalizeAtelier(atelier);
});

export const savePursuit = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((value) => pursuitSchema.parse(value)).handler(async ({ data, context }) => {
  const { data: atelier } = await context.supabase.from("worlds").select("id").eq("id", data.world_id).eq("owner_id", context.userId).maybeSingle();
  if (!atelier) throw new Error("You can only edit Pursuits in your own Atelier.");
  const { id, release_at, ...values } = data;
  const record = { ...values, release_at: release_at ? new Date(release_at).toISOString() : null };
  const { error } = id
    ? await context.supabase.from("products").update(record).eq("id", id).eq("world_id", data.world_id)
    : await context.supabase.from("products").insert(record);
  if (error) throw new Error(error.message);
  return { ok: true };
});

export const deletePursuit = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("products").delete().eq("id", data.id);
  if (error) throw new Error(error.message);
  return { ok: true };
});

export const saveClip = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((value) => z.object({ project_id: z.string().min(1).max(200), note: z.string().max(2000), remove: z.boolean().optional() }).parse(value)).handler(async ({ data, context }) => {
  const { error } = data.remove
    ? await context.supabase.from("saved_projects").delete().eq("user_id", context.userId).eq("project_id", data.project_id)
    : await context.supabase.from("saved_projects").upsert({ user_id: context.userId, project_id: data.project_id, note: data.note });
  if (error) throw new Error(error.message);
  return { ok: true };
});

export type PublicCatalog = { ateliers: Atelier[]; pursuits: Pursuit[] };
