import { RouteError, RouteNotFound } from "@/components/platform/RouteFeedback";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Search } from "lucide-react";
import { Shell } from "@/components/platform/Shell";
import { ProjectCard } from "@/components/platform/ProjectCard";
import { BrandMark } from "@/components/ambitious/BrandMark";
import { Button } from "@/components/ui/button";
import { catalogQuery } from "@/lib/catalog";
import { meta } from "@/lib/prism";

export const Route = createFileRoute("/explore")({
  head: () => meta("Explore", "Discover ambitious Pursuits and the Makers behind them."),
  validateSearch: (search: Record<string, unknown>): { q?: string; view?: string } => ({ q: typeof search["q"] === "string" ? search["q"] : "", view: search["view"] === "makers" ? "makers" : "pursuits" }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Explore,
});

function Explore() {
  const { data } = useSuspenseQuery(catalogQuery);
  const { q = "", view = "pursuits" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = q.toLowerCase();
  const pursuits = data.pursuits.filter((pursuit) => `${pursuit.name} ${pursuit.tagline} ${pursuit.kind} ${pursuit.stack.join(" ")} ${pursuit.handle}`.toLowerCase().includes(query));
  const ateliers = data.ateliers.filter((atelier) => `${atelier.name} ${atelier.handle} ${atelier.bio}`.toLowerCase().includes(query));

  return <Shell><main className="content-band platform-main">
    <p className="eyebrow text-primary">DISCOVER / FOLLOW WHAT’S NEXT</p>
    <h1 className="page-title">Find work worth <em>following.</em></h1>
    <p className="page-intro">Pursuits in motion, and the independent Makers bringing them to life.</p>
    <div className="discovery-toolbar">
      <div className="flex gap-1">
        <Button variant={view === "pursuits" ? "secondary" : "ghost"} onClick={() => navigate({ search: { q, view: "pursuits" } })}>Pursuits <span className="text-muted-foreground">{data.pursuits.length}</span></Button>
        <Button variant={view === "makers" ? "secondary" : "ghost"} onClick={() => navigate({ search: { q, view: "makers" } })}>Makers <span className="text-muted-foreground">{data.ateliers.length}</span></Button>
      </div>
      <label className="search-field"><Search size={17} /><input aria-label="Search Pursuits and Makers" placeholder="Search ideas, tools, Makers…" value={q} onChange={(event) => navigate({ search: { q: event.target.value, view }, replace: true })} /></label>
    </div>
    {view === "pursuits" ? <div className="project-grid">{pursuits.map((pursuit) => <ProjectCard key={pursuit.id} project={pursuit} />)}</div> : <div className="project-grid">{ateliers.map((atelier) => (
      <Link key={atelier.id} to="/atelier/$handle" params={{ handle: atelier.handle }} className={`atelier-card accent-${atelier.accent}`}>
        <div className="atelier-card-mark">{atelier.logo_url ? <img src={atelier.logo_url} alt="" /> : <BrandMark />}</div>
        <div className="flex justify-between mt-10 gap-4"><h2 className="font-display text-3xl">{atelier.name}</h2><ArrowUpRight /></div>
        <p className="font-mono text-xs text-muted-foreground mt-2">@{atelier.handle}</p>
        <p className="text-muted-foreground text-sm mt-5">{atelier.bio}</p>
        <p className="pursuit-card-meta mt-6">{data.pursuits.filter((pursuit) => pursuit.world_id === atelier.id).length} Pursuits</p>
      </Link>
    ))}</div>}
    {(view === "pursuits" ? pursuits : ateliers).length === 0 && <div className="empty-state"><h2>{q ? "No matches yet." : "The first mark is waiting."}</h2><p>{q ? "Try another search." : "Ambitious fills with real work as Makers publish their Ateliers."}</p>{!q && <Button asChild className="mt-6"><Link to="/auth">Begin your Atelier <ArrowUpRight /></Link></Button>}</div>}
  </main></Shell>;
}
