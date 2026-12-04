import { RouteError, RouteNotFound } from "@/components/platform/RouteFeedback";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowUpRight, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { getAtelier, saveAtelier, savePursuit, deletePursuit } from "@/lib/prism.functions";
import { meta, atelierSchema, pursuitSchema, pursuitKinds, pursuitStages, atelierTemplates, type Pursuit } from "@/lib/prism";
import { accents, type Accent } from "@/lib/palette";
import { Shell } from "@/components/platform/Shell";
import { Button } from "@/components/ui/button";

export const atelierQuery = { queryKey: ["atelier"], queryFn: () => getAtelier() };
export const Route = createFileRoute("/_authenticated/atelier")({
  head: () => meta("Your Atelier", "Shape your Atelier and publish your Pursuits on Ambitious."),
  loader: ({ context }) => context.queryClient.ensureQueryData(atelierQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: AtelierEditor,
});

type Draft = { id?: string; name: string; tagline: string; description: string; stack: string; accent: Accent; kind: Pursuit["kind"]; stage: Pursuit["stage"]; release_at: string; milestone_label: string; preview_url: string; logo_url: string; github_url: string; site_url: string };
const empty: Draft = { name: "", tagline: "", description: "", stack: "", accent: "cyan", kind: "project", stage: "building", release_at: "", milestone_label: "", preview_url: "", logo_url: "", github_url: "", site_url: "" };
const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

function AtelierEditor() {
  const { data } = useSuspenseQuery(atelierQuery);
  const cache = useQueryClient();
  const atelierFn = useServerFn(saveAtelier);
  const pursuitFn = useServerFn(savePursuit);
  const removeFn = useServerFn(deletePursuit);
  const a = data.atelier;
  const [form, setForm] = useState({ handle: a?.handle ?? "", name: a?.name ?? "", bio: a?.bio ?? "", accent: a?.accent ?? ("cyan" as Accent), template: a?.template ?? ("atmosphere" as const), logo_url: a?.logo_url ?? "", motion: a?.motion ?? ("slow" as const) });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = () => Promise.all([cache.invalidateQueries({ queryKey: ["atelier"] }), cache.invalidateQueries({ queryKey: ["catalog"] })]);
  const field = (label: string, key: keyof Draft, type = "text") => <label className="field-label mt-4" key={key}>{label}<input className="prism-input" aria-label={label} type={type} required={key === "name"} value={draft![key] as string} onChange={(e) => setDraft({ ...draft!, [key]: e.target.value })} /></label>;

  return <Shell><main className="content-band platform-main">
    <div className="section-heading"><div><p className="eyebrow text-primary">YOUR ATELIER</p><h1 className="page-title">Shape the place <em>your work lives.</em></h1></div>{a && <Button asChild variant="outline"><Link to="/atelier/$handle" params={{ handle: a.handle }}>Visit Atelier <ArrowUpRight /></Link></Button>}</div>
    <div className="studio-columns">
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await atelierFn({ data: atelierSchema.parse(form) }); await refresh(); toast.success("Your Atelier is saved"); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save"); } finally { setBusy(false); } }}>
        <h2 className="font-display text-3xl mb-6">{a ? "Identity" : "Claim your Atelier"}</h2>
        <label className="field-label">Handle<input className="prism-input" aria-label="Handle" required placeholder="your-name" value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value })} /></label>
        <label className="field-label mt-4">Atelier name<input className="prism-input" aria-label="Atelier name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="field-label mt-4">Bio<textarea className="prism-input min-h-28" aria-label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        <label className="field-label mt-4">Logo link (https)<input className="prism-input" aria-label="Logo link" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} /></label>
        <p className="field-label mt-5">Template</p><div className="choice-row">{atelierTemplates.map((t) => <button type="button" key={t} className={form.template === t ? "is-selected" : ""} onClick={() => setForm({ ...form, template: t })}>{t}</button>)}</div>
        <p className="field-label mt-5">Motion</p><div className="choice-row">{(["slow", "reduced"] as const).map((m) => <button type="button" key={m} className={form.motion === m ? "is-selected" : ""} onClick={() => setForm({ ...form, motion: m })}>{m}</button>)}</div>
        <p className="field-label mt-5">Signature colour</p><div className="flex flex-wrap gap-2 mt-3">{accents.map((c) => <button key={c} type="button" title={c} aria-label={`Signature colour ${c}`} onClick={() => setForm({ ...form, accent: c })} className={`colour-swatch accent-${c} ${form.accent === c ? "selected" : ""}`} />)}</div>
        <Button className="mt-7" disabled={busy}><Save />{a ? "Save Atelier" : "Claim Atelier"}</Button>
      </form>
      <section className="studio-projects">
        <div className="flex items-center justify-between mb-6"><h2 className="font-display text-3xl">Pursuits <span className="text-muted-foreground">{data.pursuits.length}</span></h2><Button disabled={!a} onClick={() => setDraft({ ...empty, accent: form.accent })}><Plus />New Pursuit</Button></div>
        {!a ? <p className="empty-state">Claim your Atelier first. Then give your work a place in it.</p> : data.pursuits.length === 0 && !draft ? <p className="empty-state">Your first Pursuit begins here.</p> : data.pursuits.map((p) => <div key={p.id} className="studio-project-row"><div><p className="pursuit-card-meta"><span>{p.kind}</span><span>{p.stage}</span></p><h3 className="font-display text-xl">{p.name}</h3><p className="text-sm text-muted-foreground">{p.tagline}</p></div><div className="flex gap-1">
          <Button variant="ghost" size="icon" title={`Edit ${p.name}`} onClick={() => setDraft({ ...p, stack: p.stack.join(", "), release_at: toLocal(p.release_at) })}><Pencil /></Button>
          <Button variant="ghost" size="icon" title={`Delete ${p.name}`} onClick={async () => { if (!window.confirm(`Delete ${p.name}?`)) return; try { await removeFn({ data: { id: p.id } }); await refresh(); toast.success("Pursuit deleted"); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not delete"); } }}><Trash2 /></Button></div></div>)}
        {draft && a && <form className="project-editor mt-8" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await pursuitFn({ data: pursuitSchema.parse({ ...draft, world_id: a.id, stack: draft.stack.split(",").map((s) => s.trim()).filter(Boolean) }) }); await refresh(); setDraft(null); toast.success("Pursuit published"); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save"); } finally { setBusy(false); } }}>
          <div className="flex justify-between mb-4"><h3 className="font-display text-2xl">{draft.id ? "Edit Pursuit" : "New Pursuit"}</h3><Button type="button" size="icon" variant="ghost" title="Close editor" onClick={() => setDraft(null)}><X /></Button></div>
          {field("Pursuit name", "name")}{field("Tagline", "tagline")}
          <p className="field-label mt-4">Kind</p><div className="choice-row">{pursuitKinds.map((k) => <button type="button" key={k} className={draft.kind === k ? "is-selected" : ""} onClick={() => setDraft({ ...draft, kind: k })}>{k}</button>)}</div>
          <p className="field-label mt-4">Stage</p><div className="choice-row">{pursuitStages.map((s) => <button type="button" key={s} className={draft.stage === s ? "is-selected" : ""} onClick={() => setDraft({ ...draft, stage: s })}>{s}</button>)}</div>
          <label className="field-label mt-4">Description<textarea aria-label="Description" className="prism-input min-h-32" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
          {field("Tools (comma separated)", "stack")}{field("Release date", "release_at", "datetime-local")}{field("Milestone label", "milestone_label")}{field("Preview or beta link", "preview_url")}{field("Pursuit logo link", "logo_url")}{field("GitHub repository", "github_url")}{field("Website", "site_url")}
          <div className="flex flex-wrap gap-2 mt-4">{accents.map((c) => <button key={c} type="button" title={c} aria-label={`Pursuit colour ${c}`} onClick={() => setDraft({ ...draft, accent: c })} className={`colour-swatch accent-${c} ${draft.accent === c ? "selected" : ""}`} />)}</div>
          <Button className="mt-6" disabled={busy}><Save />Publish Pursuit</Button>
        </form>}
      </section>
    </div>
  </main></Shell>;
}
