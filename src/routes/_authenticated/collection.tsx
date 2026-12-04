import { RouteError, RouteNotFound } from "@/components/platform/RouteFeedback";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getAtelier, saveClip } from "@/lib/prism.functions";
import { catalogQuery } from "@/lib/catalog";
import { meta } from "@/lib/prism";
import { Shell } from "@/components/platform/Shell";
import { ProjectCard } from "@/components/platform/ProjectCard";
import { Button } from "@/components/ui/button";

const libraryQuery = { queryKey: ["atelier"], queryFn: () => getAtelier() };
export const Route = createFileRoute("/_authenticated/collection")({
  head: () => meta("Your library", "Pursuits and private notes you saved on Ambitious."),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(libraryQuery), context.queryClient.ensureQueryData(catalogQuery)]); },
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Library,
});

function Library() {
  const { data } = useSuspenseQuery(libraryQuery);
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const save = useServerFn(saveClip);
  const cache = useQueryClient();
  return <Shell><main className="content-band platform-main">
    <p className="eyebrow text-primary">PRIVATE / ONLY YOU SEE THIS</p>
    <h1 className="page-title">Your <em>library.</em></h1>
    <div className="project-grid mt-12">{data.saves.map((s) => { const p = catalog.pursuits.find((x) => x.id === s.project_id); return <div key={s.project_id}>{p ? <ProjectCard project={p} /> : <p className="text-muted-foreground">This Pursuit is no longer available.</p>}<p className="text-muted-foreground text-sm mt-4 whitespace-pre-wrap">{s.note}</p><Button size="sm" variant="ghost" className="mt-2" onClick={async () => { try { await save({ data: { project_id: s.project_id, note: "", remove: true } }); await cache.invalidateQueries({ queryKey: ["atelier"] }); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not remove"); } }}><Trash2 />Remove</Button></div>; })}</div>
    {data.saves.length === 0 && <div className="empty-state"><Bookmark className="mx-auto mb-5 text-primary" /><h2>Nothing saved yet.</h2><Button asChild variant="outline" className="mt-5"><Link to="/explore">Explore Pursuits</Link></Button></div>}
  </main></Shell>;
}
