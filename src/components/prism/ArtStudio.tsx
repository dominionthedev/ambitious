import { useMemo, useState, type CSSProperties } from "react";
import { Download, Image as ImageIcon, Shuffle } from "lucide-react";
import { projects } from "@/data/projects";
import { artVariants, defaultVariant, downloadBlob, projectArtwork, svgDataUrl, svgToPngBlob, type ArtVariant } from "@/lib/artwork";

export function ArtStudio({ initialId }: { initialId?: string | undefined }) {
  const [id, setId] = useState(initialId ?? projects[0]!.id);
  const p = projects.find((v) => v.id === id) ?? projects[0]!;
  const [variant, setVariant] = useState<ArtVariant>(defaultVariant(p));
  const svg = useMemo(() => projectArtwork(p, variant), [p, variant]);
  const hue = { "--hue": `var(--ctp-${p.accent})` } as CSSProperties;

  return (
    <div className="flex h-full flex-col gap-3 p-4" style={hue}>
      <div className="flex flex-wrap items-center gap-2">
        <select value={id} onChange={(e) => { const np = projects.find((v) => v.id === e.target.value)!; setId(np.id); setVariant(defaultVariant(np)); }}
          className="rounded-lg border border-border bg-secondary px-2 py-1 font-mono text-xs outline-none focus:ring-2 focus:ring-ring" aria-label="Project">
          {projects.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
        <div className="flex rounded-lg bg-secondary p-0.5">
          {artVariants.map((v) => (
            <button key={v} onClick={() => setVariant(v)}
              className={`rounded-md px-2 py-1 font-mono text-xs capitalize transition ${variant === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{v}</button>
          ))}
        </div>
        <button onClick={() => setVariant(artVariants[(artVariants.indexOf(variant) + 1) % artVariants.length]!)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Next style"><Shuffle size={14} /></button>
        <div className="ml-auto flex gap-1.5">
          <button onClick={() => downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${p.id}-${variant}.svg`)}
            className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs hover:bg-secondary/70"><Download size={12} /> SVG</button>
          <button onClick={async () => downloadBlob(await svgToPngBlob(svg, 2), `${p.id}-${variant}.png`)}
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs text-primary-foreground hover:bg-primary/90"><ImageIcon size={12} /> PNG 2×</button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1">
        <img key={svg.length + variant + id} src={svgDataUrl(svg)} alt={`${p.name} social artwork`} className="absolute inset-0 m-auto max-h-full max-w-full animate-rise rounded-xl shadow-2xl ring-1 ring-border" />
      </div>
      <p className="text-center font-mono text-[10px] text-muted-foreground">1200×630 · ready for social cards · generated from name, colours & stack</p>
    </div>
  );
}
