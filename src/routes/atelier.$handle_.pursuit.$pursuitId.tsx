import { RouteError, RouteNotFound } from "@/components/platform/RouteFeedback";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowUpRight, Bookmark, Check, Code2, Download } from "lucide-react";
import { toast } from "sonner";
import { catalogQuery } from "@/lib/catalog";
import { meta } from "@/lib/prism";
import { getAtelier, saveClip } from "@/lib/prism.functions";
import { pursuitArtwork, svgDataUrl, downloadBlob } from "@/lib/artwork";
import { Shell } from "@/components/platform/Shell";
import { useAuth } from "@/components/platform/AuthProvider";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/atelier/$handle_/pursuit/$pursuitId")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(catalogQuery);
    const pursuit = data.pursuits.find((item) => item.id === params.pursuitId && item.handle === params.handle);
    if (!pursuit) throw notFound();
    return pursuit;
  },
  head: ({ loaderData }) => meta(loaderData?.name ?? "Pursuit not found", loaderData?.tagline ?? "A Pursuit on Ambitious."),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: PursuitPage,
});

function ReleaseMoment({ date, label }: { date: string; label: string }) {
  const [remaining, setRemaining] = useState<string | null>(null);
  useEffect(() => {
    const update = () => {
      const distance = new Date(date).getTime() - Date.now();
      if (distance <= 0) return setRemaining("The moment has arrived");
      const days = Math.floor(distance / 86400000);
      const hours = Math.floor((distance % 86400000) / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      setRemaining(`${days}d ${hours}h ${minutes}m`);
    };
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, [date]);
  return <div className="release-moment"><p className="eyebrow">{label || "NEXT RELEASE"}</p><strong>{remaining ?? new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</strong><span>{new Date(date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span></div>;
}

function PursuitPage() {
  const pursuit = Route.useLoaderData();
  const { user } = useAuth();
  const save = useServerFn(saveClip);
  const fetchAtelier = useServerFn(getAtelier);
  const cache = useQueryClient();
  const { data: atelier } = useQuery({ queryKey: ["atelier"], queryFn: () => fetchAtelier(), enabled: !!user });
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const clip = atelier?.saves.find((item) => item.project_id === pursuit.id);
    setNote(clip?.note ?? "");
    setSaved(!!clip);
  }, [atelier, pursuit.id]);

  return <Shell><main className={`content-band platform-main pursuit-detail accent-${pursuit.accent}`}>
    <Link to="/atelier/$handle" params={{ handle: pursuit.handle }} className="back-link"><ArrowLeft size={16} /> @{pursuit.handle}’s Atelier</Link>
    <div className="project-detail-art"><img src={svgDataUrl(pursuitArtwork(pursuit, undefined, pursuit.handle))} width={1200} height={630} alt={`${pursuit.name} generated artwork`} /></div>
    <div className="detail-columns"><article>
      <div className="pursuit-title-line">{pursuit.logo_url && <img src={pursuit.logo_url} alt={`${pursuit.name} logo`} />}<div><p className="eyebrow world-color">{pursuit.kind} / {pursuit.stage}</p><h1 className="page-title">{pursuit.name}</h1></div></div>
      <p className="page-intro">{pursuit.tagline}</p>
      <div className="flex flex-wrap gap-2 mt-6">{pursuit.stack.map((item) => <span key={item} className="stack-tag">{item}</span>)}</div>
      {pursuit.release_at && <ReleaseMoment date={pursuit.release_at} label={pursuit.milestone_label} />}
      <h2 className="font-display text-3xl mt-12 mb-4">The thinking behind it</h2>
      <p className="pursuit-description">{pursuit.description || "The Maker is still writing the story behind this Pursuit."}</p>
      <div className="flex flex-wrap gap-3 mt-8">
        {pursuit.github_url && <Button variant="outline" asChild><a href={pursuit.github_url} target="_blank" rel="noreferrer"><Code2 /> Repository <ArrowUpRight /></a></Button>}
        {pursuit.site_url && <Button asChild><a href={pursuit.site_url} target="_blank" rel="noreferrer">Visit Pursuit <ArrowUpRight /></a></Button>}
        {pursuit.preview_url && <Button variant="secondary" asChild><a href={pursuit.preview_url} target="_blank" rel="noreferrer">Open {pursuit.stage === "beta" ? "beta" : "preview"} <ArrowUpRight /></a></Button>}
        <Button variant="ghost" onClick={() => downloadBlob(new Blob([pursuitArtwork(pursuit, undefined, pursuit.handle)], { type: "image/svg+xml" }), `${pursuit.name}-ambitious.svg`)}><Download /> Artwork</Button>
      </div>
    </article><aside className="collection-tool"><Bookmark className="text-primary" /><h2 className="font-display text-2xl mt-4">Keep this Pursuit.</h2>
      {user ? <><textarea aria-label="Private note" placeholder="A private thought for your library…" value={note} onChange={(event) => setNote(event.target.value)} className="prism-input mt-5 min-h-28" /><Button className="mt-3 w-full" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await save({ data: { project_id: pursuit.id, note } }); setSaved(true); await cache.invalidateQueries({ queryKey: ["atelier"] }); toast.success("Saved to your library"); }
        catch (error) { toast.error(error instanceof Error ? error.message : "Could not save"); }
        finally { setBusy(false); }
      }}>{saved ? <Check /> : <Bookmark />}{saved ? "Update saved Pursuit" : "Save Pursuit"}</Button></> : <><p className="text-sm text-muted-foreground mt-3 mb-5">Save it with a private note, and return when the time is right.</p><Button asChild variant="outline"><Link to="/auth">Sign in to save <ArrowUpRight /></Link></Button></>}
    </aside></div>
  </main></Shell>;
}
