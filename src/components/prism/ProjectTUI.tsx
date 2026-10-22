import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { projects, repoUrl, type Project } from "@/data/projects";
import { projectArtwork, svgDataUrl } from "@/lib/artwork";

type Pane = "about" | "stack" | "stats" | "art";
const panes: Pane[] = ["about", "stack", "stats", "art"];

function Box({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`relative rounded-sm border px-3 pb-2 pt-3 ${className}`} style={{ borderColor: "color-mix(in oklab, var(--hue) 55%, transparent)" }}>
      <span className="absolute -top-2.5 left-3 bg-crust px-1 text-xs" style={{ color: "var(--hue)" }}>┤ {title} ├</span>
      {children}
    </section>
  );
}

const bar = (v: number, max: number, width = 24) => {
  const n = max ? Math.round((v / max) * width) : 0;
  return "█".repeat(n) + "░".repeat(width - n);
};

/** A full-screen, keyboard-driven TUI rendering of a project. q quits, ←/→ switch projects, 1–4 panes. */
export function ProjectTUI({ project, onExit, onSelect, onEnter }: {
  project: Project; onExit: () => void; onSelect: (id: string) => void; onEnter: (id: string) => void;
}) {
  const [pane, setPane] = useState<Pane>("about");
  const idx = projects.findIndex((p) => p.id === project.id);
  const maxStars = Math.max(1, ...projects.map((p) => p.stars));
  const cli = project.stack.some((s) => /cli|tui|tmux/i.test(s));

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "q" || k === "Escape") onExit();
      else if (k === "ArrowRight" || k === "l") onSelect(projects[(idx + 1) % projects.length]!.id);
      else if (k === "ArrowLeft" || k === "h") onSelect(projects[(idx - 1 + projects.length) % projects.length]!.id);
      else if (k === "Tab") { e.preventDefault(); setPane((p) => panes[(panes.indexOf(p) + 1) % panes.length]!); }
      else if (/^[1-4]$/.test(k)) setPane(panes[Number(k) - 1]!);
      else if (k === "Enter") onEnter(project.id);
      else if (k === "g") window.open(repoUrl(project), "_blank", "noopener");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [idx, project, onExit, onSelect, onEnter]);

  const hue = { "--hue": `var(--ctp-${project.accent})` } as CSSProperties;

  return (
    <div key={project.id} className="flex h-full animate-rise flex-col gap-3 bg-crust p-3 font-mono text-[13px] leading-relaxed" style={{ ...hue, animationDuration: "0.35s" }}>
      <header className="flex items-center gap-3 px-1" style={{ color: "var(--hue)" }}>
        <span className="font-bold">▓▒░ {project.name.toUpperCase()}</span>
        <span className="text-muted-foreground">— {project.tagline}</span>
        <span className="ml-auto text-muted-foreground">[{idx + 1}/{projects.length}]</span>
      </header>
      <nav className="flex gap-1 px-1">
        {panes.map((p, i) => (
          <button key={p} onClick={() => setPane(p)} className="px-2"
            style={pane === p ? { background: "var(--hue)", color: "var(--ctp-crust)" } : { color: "var(--ctp-subtext)" }}>
            {i + 1}:{p}
          </button>
        ))}
      </nav>
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_15rem] gap-3">
        <Box title={pane} className="min-h-0 overflow-auto">
          {pane === "about" && (
            <div className="space-y-3">
              <p className="whitespace-pre-wrap">{project.description}</p>
              <p className="text-muted-foreground"><span className="text-green">$</span> git clone {repoUrl(project)}.git</p>
              {cli && (
                <pre className="text-muted-foreground">{`usage: ${project.id} [command] [flags]\n\n  -h, --help     show help\n  -v, --version  print version`}</pre>
              )}
            </div>
          )}
          {pane === "stack" && (
            <ul className="space-y-1">
              {project.stack.map((s, i) => (
                <li key={s}><span style={{ color: "var(--hue)" }}>{i === project.stack.length - 1 ? "└─" : "├─"}</span> {s}</li>
              ))}
            </ul>
          )}
          {pane === "stats" && (
            <div className="space-y-1">
              <div>stars <span style={{ color: "var(--ctp-yellow)" }}>{bar(project.stars, maxStars)}</span> {project.stars}</div>
              <div>forks <span style={{ color: "var(--ctp-sky)" }}>{bar(project.forks, maxStars)}</span> {project.forks}</div>
              <div className="pt-2 text-muted-foreground">relative to the busiest repo ({maxStars}★)</div>
            </div>
          )}
          {pane === "art" && (
            <img src={svgDataUrl(projectArtwork(project))} alt={`${project.name} artwork`} className="w-full rounded-sm" />
          )}
        </Box>
        <div className="flex min-h-0 flex-col gap-3">
          <Box title="meta">
            <dl className="grid grid-cols-[4rem_1fr] gap-y-0.5">
              <dt className="text-muted-foreground">id</dt><dd>{project.id}</dd>
              <dt className="text-muted-foreground">year</dt><dd>{project.year}</dd>
              <dt className="text-muted-foreground">stars</dt><dd>{project.stars}</dd>
              <dt className="text-muted-foreground">lang</dt><dd>{project.stack[0]}</dd>
            </dl>
          </Box>
          <Box title="worlds" className="min-h-0 flex-1 overflow-auto">
            {projects.map((p) => (
              <button key={p.id} onClick={() => onSelect(p.id)} className="block w-full truncate text-left"
                style={p.id === project.id ? { color: "var(--hue)" } : { color: "var(--ctp-subtext)" }}>
                {p.id === project.id ? "▸" : " "} {p.id}
              </button>
            ))}
          </Box>
        </div>
      </div>
      <footer className="flex flex-wrap gap-x-4 px-1 text-xs text-muted-foreground">
        <span><b style={{ color: "var(--hue)" }}>q</b> quit</span>
        <span><b style={{ color: "var(--hue)" }}>←/→</b> world</span>
        <span><b style={{ color: "var(--hue)" }}>1-4/tab</b> pane</span>
        <span><b style={{ color: "var(--hue)" }}>enter</b> open world</span>
        <span><b style={{ color: "var(--hue)" }}>g</b> github</span>
      </footer>
    </div>
  );
}
