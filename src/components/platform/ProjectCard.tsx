import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { pursuitArtwork, svgDataUrl } from "@/lib/artwork";
import type { Pursuit } from "@/lib/prism";

export function ProjectCard({ project: pursuit }: { project: Pursuit }) {
  return (
    <Link to="/atelier/$handle/pursuit/$pursuitId" params={{ handle: pursuit.handle, pursuitId: pursuit.id }} className={`project-card accent-${pursuit.accent}`}>
      <div className="project-art">
        <img src={svgDataUrl(pursuitArtwork(pursuit, undefined, pursuit.handle))} width={1200} height={630} loading="lazy" alt={`${pursuit.name} generated artwork`} />
        <ArrowUpRight className="art-arrow" />
        {pursuit.logo_url && <img className="pursuit-card-logo" src={pursuit.logo_url} alt="" />}
      </div>
      <div className="pursuit-card-meta"><span>{pursuit.kind}</span><span>{pursuit.stage}</span></div>
      <div className="pt-3 flex justify-between gap-3"><h3 className="font-display text-2xl">{pursuit.name}</h3></div>
      <p className="text-muted-foreground text-sm mt-1">{pursuit.tagline}</p>
      <div className="flex justify-between mt-4 font-mono text-[10px] text-muted-foreground"><span>@{pursuit.handle}</span><span>{pursuit.stack.slice(0, 2).join(" / ")}</span></div>
    </Link>
  );
}
