import { RouteError, RouteNotFound } from "@/components/platform/RouteFeedback";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BrandMark } from "@/components/ambitious/BrandMark";
import { AmbientSurface } from "@/components/ambitious/AmbientSurface";
import { catalogQuery } from "@/lib/catalog";
import { meta } from "@/lib/prism";
import { Shell } from "@/components/platform/Shell";
import { ProjectCard } from "@/components/platform/ProjectCard";

export const Route = createFileRoute("/atelier/$handle")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(catalogQuery);
    const atelier = data.ateliers.find((item) => item.handle === params.handle);
    if (!atelier) throw notFound();
    return atelier;
  },
  head: ({ loaderData }) => meta(loaderData?.name ?? "Atelier not found", loaderData?.bio ?? "Discover a Maker’s Atelier on Ambitious."),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: AtelierPage,
});

function AtelierPage() {
  const atelier = Route.useLoaderData();
  const { data } = useSuspenseQuery(catalogQuery);
  const pursuits = data.pursuits.filter((pursuit) => pursuit.world_id === atelier.id);

  return <Shell><main className={`creator-atelier template-${atelier.template} motion-${atelier.motion} accent-${atelier.accent}`}>
    <div className="atelier-ambient"><AmbientSurface /></div>
    <div className="content-band atelier-intro">
      <div className="atelier-identity-mark">{atelier.logo_url ? <img src={atelier.logo_url} alt={`${atelier.name} logo`} /> : <BrandMark />}</div>
      <p className="eyebrow world-color">ATELIER / @{atelier.handle}</p>
      <h1 className="page-title">{atelier.name}<span className="world-color">.</span></h1>
      <p className="page-intro">{atelier.bio}</p>
      <div className="atelier-signature"><span>{pursuits.length} Pursuits</span><span>{new Set(pursuits.map((pursuit) => pursuit.kind)).size} forms of work</span><span>Made in the open</span></div>
    </div>
    <div className="content-band atelier-work">
      <div className="section-heading"><div><p className="eyebrow">THE WORK / IN MOTION</p><h2>Current Pursuits.</h2></div></div>
      {pursuits.length ? <div className="project-grid">{pursuits.map((pursuit) => <ProjectCard key={pursuit.id} project={pursuit} />)}</div> : <p className="empty-state">This Atelier is taking shape. Its first Pursuit will appear here.</p>}
    </div>
  </main></Shell>;
}
