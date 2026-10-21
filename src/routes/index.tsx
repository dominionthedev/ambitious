import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Compass, Monitor, Terminal, NotebookPen, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  X, Maximize2, Timer, Palette, ArrowLeft, ArrowUpRight, Code2, BookOpen, FileText, Sparkles, LoaderCircle,
} from "lucide-react";
import { projects, repoUrl, type Project } from "@/data/projects";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Worlds — Project Showcase" },
      { name: "description", content: "An interactive, multi-directional showcase of projects with explorer, desktop and terminal modes." },
      { property: "og:title", content: "Worlds — Project Showcase" },
      { property: "og:description", content: "Explore projects as worlds. Move in every direction." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Mode = "explorer" | "desktop" | "terminal";
const modeBg: Record<Mode, string> = { explorer: "bg-spaced", desktop: "bg-glass", terminal: "bg-scratchy" };
const hue = (p: Project) => ({ "--hue": `var(--ctp-${p.accent})` }) as CSSProperties;
const COLS = 3;
const ROWS = Math.ceil(projects.length / COLS);

function Index() {
  const [mode, setMode] = useState<Mode>("explorer");
  const [pad, setPad] = useState(false);
  const [worldId, setWorldId] = useState<string | null>(null);
  const current = projects.find((p) => p.id === worldId) ?? projects[0]!;
  return (
    <main className={`relative h-screen w-screen overflow-hidden transition-[background] duration-700 ${modeBg[mode]}`} style={hue(current)}>
      <div key={mode} className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 animate-wash animate-pulse-glow" style={{ background: "var(--wash)" }} />
      <Sidebar mode={mode} setMode={setMode} pad={pad} setPad={setPad} />
      <div key={mode + "-v"} className="absolute inset-0 pl-16 animate-rise">
        {mode === "explorer" && <Explorer onEnter={(id) => setWorldId(id)} />}
        {mode === "desktop" && <Desktop onEnter={(id) => setWorldId(id)} />}
        {mode === "terminal" && <TerminalMode setMode={setMode} onEnter={(id) => setWorldId(id)} />}
      </div>
      {pad && mode === "explorer" && <ToolPanel onClose={() => setPad(false)} />}
      {worldId && <ProjectWorld project={projects.find((p) => p.id === worldId)!} onClose={() => setWorldId(null)} />}
    </main>
  );
}

function Sidebar({ mode, setMode, pad, setPad }: { mode: Mode; setMode: (m: Mode) => void; pad: boolean; setPad: (b: boolean) => void }) {
  const items: { m: Mode; icon: typeof Compass; label: string }[] = [
    { m: "explorer", icon: Compass, label: "Explorer" },
    { m: "desktop", icon: Monitor, label: "Desktop" },
    { m: "terminal", icon: Terminal, label: "Terminal" },
  ];
  return (
    <nav className="glass fixed inset-y-3 left-3 z-40 flex w-12 flex-col items-center gap-2 rounded-2xl py-3">
      <div className="mb-3 h-6 w-6 rounded-full bg-gradient-to-t from-mauve to-pink glow" />
      {items.map(({ m, icon: I, label }) => (
        <button key={m} title={label} aria-label={label} onClick={() => setMode(m)}
          className={`group relative grid h-9 w-9 place-items-center rounded-xl transition-all duration-300 hover:scale-110 ${mode === m ? "bg-primary text-primary-foreground glow" : "text-muted-foreground hover:bg-secondary"}`}>
          <I size={18} />
          <span className="glass pointer-events-none absolute left-12 whitespace-nowrap rounded-md px-2 py-1 text-xs opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100">{label}</span>
        </button>
      ))}
      {mode === "explorer" && (
        <>
          <div className="my-2 h-px w-6 bg-border" />
          <button title="Scratchpad & tools" aria-label="Scratchpad and tools" onClick={() => setPad(!pad)}
            className={`grid h-9 w-9 place-items-center rounded-xl transition-all hover:scale-110 ${pad ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
            <NotebookPen size={18} />
          </button>
        </>
      )}
    </nav>
  );
}

/* ---------- Project worlds ---------- */
type WorldTab = "overview" | "readme" | "docs";
type RepoDoc = { name: string; path: string; type: string; html_url?: string };
type RepoMeta = { stargazers_count?: number; forks_count?: number; language?: string | null };
// prettier-ignore
function repoSlug(id: string) { return id === "timeline-nvim" ? "timeline.nvim" : id === "git-yazi" ? "git.yazi" : id; }
// prettier-ignore
function decodeRepoText(content: string) {
  const bytes = Uint8Array.from(atob(content.replace(/\n/g, "")), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
// prettier-ignore
function markdownHref(href: string, repo: string, path: string) {
  if (/^(https?:|mailto:|#)/i.test(href)) return href;
  const base = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
  const target = (base + href).replace(/^\.\//, "").replace(/\/\.\//g, "/");
  return "https://github.com/dominionthedev/" + repo + "/blob/HEAD/" + target;
}
function resolveRepoAsset(src: string, repo: string, path: string) {
  if (/^(https?:|data:|blob:)/i.test(src) || src.startsWith("//")) return src;
  const base = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
  const clean = (base + src).replace(/^\.\/+/, "").replace(/\/\.\//g, "/");
  return "https://raw.githubusercontent.com/dominionthedev/" + repo + "/HEAD/" + clean;
}

function MermaidPreview({ source }: { source: string }) {
  const [failed, setFailed] = useState(false);
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify({
    code: source,
    mermaid: { theme: "dark", themeVariables: { background: "#11101b", primaryColor: "#28243a", primaryTextColor: "#f5f2ff", lineColor: "#b9a5ff" } },
  })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return (
    <section className="my-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0a12]/80">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[.2em] text-white/45">Mermaid diagram</span>
        <a href={"https://mermaid.live/edit#base64:" + encoded} target="_blank" rel="noreferrer" className="text-xs text-[var(--world-accent)] hover:underline">Open editor ↗</a>
      </header>
      {!failed ? <div className="grid min-h-32 place-items-center overflow-x-auto p-4">
        <img src={"https://mermaid.ink/svg/" + encoded} alt="Rendered Mermaid diagram" className="max-h-[34rem] max-w-full object-contain" onError={() => setFailed(true)} />
      </div> : <p className="px-4 py-3 text-xs text-white/45">Diagram preview is unavailable. Mermaid source is available below.</p>}
      <details className="border-t border-white/10">
        <summary className="cursor-pointer px-4 py-2.5 text-xs text-white/55 hover:text-white/80">View Mermaid source</summary>
        <pre className="overflow-x-auto p-4 text-xs leading-6 text-white/70"><code>{source}</code></pre>
      </details>
    </section>
  );
}

function CodePreview({ source, language = "" }: { source: string; language?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const lines = source.split("\n");
  const long = lines.length > 18;
  const lang = language.trim().split(/\s+/)[0] || "code";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <section className="world-code my-5 overflow-hidden rounded-2xl border border-white/10 bg-[#090910]/90">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[.025] px-4 py-2.5">
        <div className="flex items-center gap-2.5"><span className="h-2 w-2 rounded-full" style={{ background: "var(--world-accent)" }} /><span className="font-mono text-[10px] uppercase tracking-[.2em] text-white/50">{lang}</span><span className="text-[10px] text-white/25">{lines.length} lines</span></div>
        <div className="flex items-center gap-3">
          {long && <button onClick={() => setExpanded(!expanded)} className="text-xs text-white/45 hover:text-white/85">{expanded ? "Collapse" : "Expand"}</button>}
          <button onClick={copy} className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-white/60 transition hover:bg-white/[.06] hover:text-white">{copied ? "Copied" : "Copy code"}</button>
        </div>
      </header>
      <div className={"overflow-x-auto " + (long && !expanded ? "max-h-[25rem] overflow-y-hidden" : "")}>
        <pre className="min-w-max py-3 text-[12px] leading-6 sm:text-[13px]"><code>{lines.map((line, i) => <span key={i} className="grid grid-cols-[3.25rem_minmax(0,1fr)] pr-5 hover:bg-white/[.025]"><span className="select-none pr-4 text-right font-mono text-white/20">{i + 1}</span><span className="font-mono text-white/80">{line || " "}</span></span>)}</code></pre>
      </div>
      {long && !expanded && <button onClick={() => setExpanded(true)} className="w-full border-t border-white/10 py-2 text-xs text-[var(--world-accent)] hover:bg-white/[.025]">Show all {lines.length} lines</button>}
    </section>
  );
}

function InlineMarkdown({ text, repo, path }: { text: string; repo: string; path: string }) {
  const parts: React.ReactNode[] = [];
  const tick = String.fromCharCode(96);
  const pattern = new RegExp("(!?\\[[^\\]]*\\]\\([^)]+\\)|\\*\\*[^*]+\\*\\*|" + tick + "[^" + tick + "]+" + tick + "|\\*[^*]+\\*)", "g");
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const token = match[0], at = match.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    if (token.startsWith("![")) {
      const m = token.match(/^!\\[([^\\]]*)\\]\\(([^)]+)\\)$/);
      if (m) {
        const src = resolveRepoAsset(m[2], repo, path);
        const isBadge = /shields\.io|badge/i.test(src) || /badge|build|license|coverage|version|stars|downloads/i.test(m[1]);
        parts.push(<a key={at} href={src} target="_blank" rel="noreferrer" className="inline-flex max-w-full align-middle"><img src={src} alt={m[1]} loading="lazy" className={isBadge ? "my-1 mr-1 inline-block max-h-6 max-w-full object-contain" : "my-2 max-h-72 max-w-full rounded-lg object-contain"} /></a>);
      }
    } else if (token.startsWith("[")) {
      const m = token.match(/^\[([^\]]*)\]\(([^)]+)\)$/);
      if (m) parts.push(<a key={at} href={markdownHref(m[2], repo, path)} target="_blank" rel="noreferrer" className="text-[var(--world-accent)] underline decoration-white/20 underline-offset-4 hover:decoration-current">{m[1]}</a>);
    } else if (token.startsWith("**")) parts.push(<strong key={at} className="font-semibold text-white/90">{token.slice(2, -2)}</strong>);
    else if (token.startsWith(tick)) parts.push(<code key={at} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[.88em] text-[var(--world-accent)]">{token.slice(1, -1)}</code>);
    else parts.push(<em key={at}>{token.slice(1, -1)}</em>);
    last = at + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function MarkdownView({ source, repo, path = "README.md" }: { source: string; repo: string; path?: string }) {
  const output: React.ReactNode[] = [];
  let code: string[] = [], para: string[] = [], inCode = false, codeLanguage = "", list: string[] = [];
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const flush = () => {
    if (para.length) { output.push(<p key={output.length} className="my-4 leading-7 text-white/65"><InlineMarkdown text={para.join(" ")} repo={repo} path={path} /></p>); para = []; }
    if (list.length) { output.push(<ul key={output.length} className="my-4 list-disc space-y-2 pl-6 text-white/65">{list.map((item, i) => <li key={i}><InlineMarkdown text={item} repo={repo} path={path} /></li>)}</ul>); list = []; }
  };
  const fence = String.fromCharCode(96).repeat(3);
  const isTableDivider = (line: string) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trimStart().startsWith(fence) || line.trimStart().startsWith("~~~")) {
      flush();
      if (inCode) {
        const value = code.join("\n");
        output.push(codeLanguage.toLowerCase() === "mermaid" ? <MermaidPreview key={output.length} source={value} /> : <CodePreview key={output.length} source={value} language={codeLanguage} />);
        code = []; codeLanguage = ""; inCode = false;
      } else { inCode = true; codeLanguage = line.trim().slice(3).trim(); }
      continue;
    }
    if (inCode) { code.push(line); continue; }
    if (!line.trim()) { flush(); continue; }
    if (line.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      flush();
      const headers = cells(line);
      const alignments = cells(lines[i + 1]).map((cell) => cell.startsWith(":") && cell.endsWith(":") ? "center" : cell.endsWith(":") ? "right" : "left");
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) { rows.push(cells(lines[i])); i++; }
      i--;
      output.push(<div key={output.length} className="my-6 max-w-full overflow-x-auto rounded-xl border border-white/10"><table className="w-full min-w-[28rem] border-collapse text-left text-sm"><thead className="bg-white/[.055]"><tr>{headers.map((cell, j) => <th key={j} className="border-b border-white/10 px-4 py-3 font-medium text-white/85" style={{ textAlign: alignments[j] as "left" | "center" | "right" }}><InlineMarkdown text={cell} repo={repo} path={path} /></th>)}</tr></thead><tbody>{rows.map((row, ri) => <tr key={ri} className="odd:bg-white/[.015] hover:bg-white/[.035]">{headers.map((_, j) => <td key={j} className="border-b border-white/[.06] px-4 py-3 align-top text-white/65" style={{ textAlign: alignments[j] as "left" | "center" | "right" }}><InlineMarkdown text={row[j] ?? ""} repo={repo} path={path} /></td>)}</tr>)}</tbody></table></div>);
      continue;
    }
    const image = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      flush();
      const src = resolveRepoAsset(image[2], repo, path);
      const isBadge = /shields\.io|badge/i.test(src) || /badge|build|license|coverage|version|stars|downloads/i.test(image[1]);
      output.push(isBadge
        ? <span key={output.length} className="my-1 mr-1 inline-flex align-middle"><a href={src} target="_blank" rel="noreferrer"><img src={src} alt={image[1]} loading="lazy" className="max-h-6 max-w-full object-contain" /></a></span>
        : <figure key={output.length} className="my-6"><a href={src} target="_blank" rel="noreferrer"><img src={src} alt={image[1]} loading="lazy" className="max-h-[34rem] max-w-full rounded-xl border border-white/10 object-contain shadow-2xl" /></a>{image[1] && <figcaption className="mt-2 text-xs text-white/35">{image[1]}</figcaption>}</figure>);
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.+)$/);
    if (h) {
      flush();
      const level = h[1].length, cls = level === 1 ? "mt-8 mb-4 text-3xl font-semibold" : level === 2 ? "mt-7 mb-3 text-2xl font-semibold" : level === 3 ? "mt-5 mb-2 text-lg font-semibold" : "mt-4 mb-2 text-base font-semibold";
      output.push(<h3 key={output.length} className={cls + " text-white"}><InlineMarkdown text={h[2].replace(/\s+#+$/, "")} repo={repo} path={path} /></h3>);
      continue;
    }
    if (/^\s*([-*+]|(\d+)\.)\s+/.test(line)) {
      if (para.length) { output.push(<p key={output.length} className="my-4 leading-7 text-white/65"><InlineMarkdown text={para.join(" ")} repo={repo} path={path} /></p>); para = []; }
      list.push(line.replace(/^\s*([-*+]|(\d+)\.)\s+/, ""));
      continue;
    }
    if (/^>\s?/.test(line)) {
      flush();
      output.push(<blockquote key={output.length} className="my-4 border-l-2 pl-4 italic text-white/55" style={{ borderColor: "var(--world-accent)" }}><InlineMarkdown text={line.replace(/^>\s?/, "")} repo={repo} path={path} /></blockquote>);
      continue;
    }
    if (/^---+$/.test(line.trim())) { flush(); output.push(<hr key={output.length} className="my-6 border-white/10" />); continue; }
    para.push(line.trim());
  }
  flush();
  if (inCode && code.length) {
    const value = code.join("\n");
    output.push(codeLanguage.toLowerCase() === "mermaid" ? <MermaidPreview key={output.length} source={value} /> : <CodePreview key={output.length} source={value} language={codeLanguage} />);
  }
  return <div className="world-markdown">{output}</div>;
}
// prettier-ignore
function ProjectWorld({ project, onClose }: { project: Project; onClose: () => void }) {
  const [tab, setTab] = useState<WorldTab>("overview"), [readme, setReadme] = useState("");
  const [docs, setDocs] = useState<RepoDoc[]>([]), [selectedDoc, setSelectedDoc] = useState<RepoDoc | null>(null), [docContent, setDocContent] = useState("");
  const [loading, setLoading] = useState(true), [docLoading, setDocLoading] = useState(false), [error, setError] = useState("");
  const [repoMeta, setRepoMeta] = useState<RepoMeta | null>(null);
  const slug = repoSlug(project.id);
  const style = { ...hue(project), "--world-accent": "var(--hue)" } as CSSProperties;
  useEffect(() => {
    let cancelled = false;
    setRepoMeta(null);
    fetch("https://api.github.com/repos/dominionthedev/" + slug, { headers: { Accept: "application/vnd.github+json" } }).then((r) => r.ok ? r.json() : null).then((meta) => { if (!cancelled) setRepoMeta(meta); }).catch(() => undefined);
    setLoading(true); setError(""); setReadme(""); setDocs([]); setSelectedDoc(null); setDocContent("");
    const headers = { Accept: "application/vnd.github+json" };
    Promise.all([
      fetch("https://api.github.com/repos/dominionthedev/" + slug + "/readme", { headers }).then(async (r) => { if (!r.ok) throw new Error("README unavailable"); return r.json(); }),
      fetch("https://api.github.com/repos/dominionthedev/" + slug + "/git/trees/HEAD?recursive=1", { headers }).then(async (r) => { if (!r.ok) return []; const tree = await r.json(); return (tree.tree ?? []).filter((x: { path: string; type: string }) => x.type === "blob" && /\.(md|mdx|txt)$/i.test(x.path) && (x.path.startsWith("docs/") || x.path.startsWith("doc/") || (x.path.includes("/") && x.path.toLowerCase() !== "readme.md"))); }),
    ]).then(([r, d]) => {
      if (cancelled) return;
      setReadme(decodeRepoText(r.content ?? ""));
      setDocs(Array.isArray(d) ? d.map((x: { path: string }) => ({ path: x.path, name: x.path.split("/").pop() ?? x.path, type: "file" })) : []);
    }).catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : "Could not load repository content."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [onClose]);
  const openDoc = async (doc: RepoDoc) => {
    setSelectedDoc(doc); setDocContent(""); setDocLoading(true);
    try { const r = await fetch("https://api.github.com/repos/dominionthedev/" + slug + "/contents/" + doc.path, { headers: { Accept: "application/vnd.github+json" } }); if (!r.ok) throw new Error("Document could not be loaded"); const data = await r.json(); setDocContent(decodeRepoText(data.content ?? "")); }
    catch (e) { setDocContent(e instanceof Error ? e.message : "Could not load document."); } finally { setDocLoading(false); }
  };
  const terminal = ["panewatch", "termfx", "drop", "leak", "timeline-nvim", "neobar", "git-yazi"].includes(project.id);
  const studio = ["finite", "site", "alfig", "sheme"].includes(project.id);
  const isolated = ["runbox", "odd"].includes(project.id);
  const worldClass = terminal ? "world-terminal" : studio ? "world-studio" : isolated ? "world-isolated" : "world-general";
  const label = terminal ? "TERMINAL WORKSHOP" : studio ? "CREATIVE STUDIO" : isolated ? "ISOLATED TERRITORY" : "PROJECT WORLD";
  const heroMatch = readme.match(/^!\[([^\]]*)\]\(([^)]+)\)/m);
  const heroSrc = heroMatch && !/shields\.io|badge/i.test(heroMatch[2]) && !/badge|build|license|coverage|version|stars|downloads/i.test(heroMatch[1])
    ? resolveRepoAsset(heroMatch[2], slug, "README.md")
    : "";
  return (
    <section className={"world-shell fixed inset-0 z-[70] overflow-y-auto " + worldClass} style={style} data-world={project.id} role="dialog" aria-modal="true" aria-label={project.name + " project world"}>
      <div className="world-ambient pointer-events-none fixed inset-0" /><div className="world-orb world-orb-a pointer-events-none fixed" /><div className="world-orb world-orb-b pointer-events-none fixed" />
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#0b0a12]/75 px-4 py-3 backdrop-blur-2xl sm:px-8">
        <button onClick={onClose} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/80 transition hover:bg-white/[0.08]"><ArrowLeft size={16} /> Leave world</button>
        <div className="hidden items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-white/40 sm:flex"><span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: "var(--world-accent)" }} /> {label}</div>
        <a href={repoUrl(project)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-white/70 hover:text-white"><Code2 size={16} /><span className="hidden sm:inline">Source</span><ArrowUpRight size={12} /></a>
      </header>
      <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-10 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,.65fr)] lg:items-end">
          <div className="world-intro"><div className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-white/45"><span className="h-px w-8" style={{ background: "var(--world-accent)" }} /> {label} <span>/ {String(projects.findIndex((p) => p.id === project.id) + 1).padStart(2, "0")}</span></div>
            <h1 className="world-title text-6xl font-semibold leading-[0.92] tracking-[-0.065em] sm:text-8xl lg:text-[8rem]">{project.name}<span style={{ color: "var(--world-accent)" }}>.</span></h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/65 sm:text-xl">{project.tagline}</p><div className="mt-7 flex flex-wrap gap-2">{project.stack.map((s) => <span key={s} className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 font-mono text-[11px] text-white/70">{s}</span>)}</div>
          </div>
          <div className="world-signal relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-6 sm:p-8"><div className="absolute -right-8 -top-10 h-40 w-40 rounded-full blur-3xl opacity-25" style={{ background: "var(--world-accent)" }} /><div className="relative flex items-center justify-between"><span className="font-mono text-[10px] tracking-[0.2em] text-white/45">WORLD INDEX</span><Sparkles size={17} style={{ color: "var(--world-accent)" }} /></div>
            <p className="relative mt-5 text-2xl font-medium leading-snug text-white/90">{project.description}</p><div className="relative mt-8 grid grid-cols-3 gap-3"><div><div className="text-2xl font-semibold text-white">{project.year}</div><div className="mt-1 text-[10px] uppercase tracking-widest text-white/40">Started</div></div><div><div className="text-2xl font-semibold text-white">{repoMeta?.stargazers_count ?? project.stars}</div><div className="mt-1 text-[10px] uppercase tracking-widest text-white/40">Stars</div></div><div><div className="text-2xl font-semibold text-white">{repoMeta?.forks_count ?? project.forks}</div><div className="mt-1 text-[10px] uppercase tracking-widest text-white/40">Forks</div></div></div><p className="relative mt-5 text-[10px] text-white/35">{repoMeta?.language ? "Primary language: " + repoMeta.language + " · " : ""}{repoMeta ? "Live repository metadata" : "Repository metrics are portfolio snapshots until GitHub responds."}</p>
          </div>
        </div>
        <div className="mt-16 border-b border-white/10"><nav className="flex flex-wrap gap-2" aria-label="Project world sections">
          {([{ id: "overview", label: "Overview", icon: Sparkles }, { id: "readme", label: "README", icon: BookOpen }, { id: "docs", label: "Docs", icon: FileText }] as const).map(({ id, label: textLabel, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={"relative inline-flex items-center gap-2 px-4 py-4 text-sm transition " + (tab === id ? "text-white" : "text-white/45 hover:text-white/80")}><Icon size={15} /> {textLabel}{tab === id && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full" style={{ background: "var(--world-accent)", boxShadow: "0 0 18px var(--world-accent)" }} />}</button>)}
          <a href={"https://github.com/dominionthedev/" + slug + "/tree/HEAD/docs"} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-2 px-3 py-4 text-xs text-white/40 hover:text-white/80">Repository docs <ArrowUpRight size={13} /></a>
        </nav></div>
        {tab === "overview" && <div className="grid gap-5 pt-8 md:grid-cols-2">
          <article className="world-panel rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:p-8"><span className="font-mono text-[10px] tracking-[0.2em] text-white/35">01 / ABOUT</span><h2 className="mt-4 text-2xl font-semibold text-white">The idea</h2><p className="mt-3 leading-7 text-white/60">{project.description}</p>{heroSrc && <a href={heroSrc} target="_blank" rel="noreferrer" className="mt-6 block overflow-hidden rounded-xl border border-white/10 bg-black/20"><img src={heroSrc} alt={project.name + " project preview"} loading="lazy" className="max-h-80 w-full object-contain transition-transform duration-500 hover:scale-[1.02]" /></a>}<a href={repoUrl(project)} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm" style={{ color: "var(--world-accent)" }}>Explore source <ArrowUpRight size={15} /></a></article>
          <article className="world-panel rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:p-8"><span className="font-mono text-[10px] tracking-[0.2em] text-white/35">02 / FIELD NOTES</span><h2 className="mt-4 text-2xl font-semibold text-white">From the repository</h2>{loading ? <p className="mt-4 flex items-center gap-2 text-sm text-white/45"><LoaderCircle size={15} className="animate-spin" /> Reading README…</p> : error ? <p className="mt-4 text-sm text-white/50">{error}</p> : <MarkdownView source={readme.split("\n").slice(0, 8).join("\n")} repo={slug} />}<button onClick={() => setTab("readme")} className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/75 hover:bg-white/[0.04]">Read full README <ArrowUpRight size={14} /></button></article>
          <article className="world-panel rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:p-8 md:col-span-2"><span className="font-mono text-[10px] tracking-[0.2em] text-white/35">03 / MATERIALS</span><h2 className="mt-4 text-2xl font-semibold text-white">Built with</h2><div className="mt-5 flex flex-wrap gap-2">{project.stack.map((s, i) => <span key={s} className="rounded-xl border border-white/10 px-4 py-3 text-sm text-white/75" style={{ background: i === 0 ? "color-mix(in srgb, var(--world-accent) 12%, transparent)" : "transparent" }}>{s}</span>)}</div></article>
        </div>}
        {tab === "readme" && <div className="grid gap-8 pt-8 lg:grid-cols-[minmax(0,1fr)_240px]"><article className="world-panel min-w-0 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-9">{loading ? <div className="flex items-center gap-3 py-12 text-white/55"><LoaderCircle size={18} className="animate-spin" /> Loading README from GitHub…</div> : error ? <div className="py-10 text-white/60">{error}<p className="mt-4"><a href={repoUrl(project)} target="_blank" rel="noreferrer" className="underline">Open repository on GitHub</a></p></div> : <MarkdownView source={readme} repo={slug} />}</article><aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.025] p-5"><span className="font-mono text-[10px] tracking-[0.2em] text-white/35">PROJECT LINKS</span><a href={repoUrl(project)} target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-3 rounded-xl p-3 text-sm text-white/65 hover:bg-white/[0.05] hover:text-white"><Code2 size={17} /> GitHub repository <ArrowUpRight size={14} className="ml-auto" /></a><button onClick={() => setTab("docs")} className="flex w-full items-center gap-3 rounded-xl p-3 text-sm text-white/65 hover:bg-white/[0.05] hover:text-white"><FileText size={17} /> Browse docs <ArrowUpRight size={14} className="ml-auto" /></button></aside></div>}
        {tab === "docs" && <div className="grid gap-6 pt-8 lg:grid-cols-[250px_minmax(0,1fr)]"><aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.025] p-4"><div className="mb-3 flex items-center justify-between px-2"><span className="font-mono text-[10px] tracking-[0.2em] text-white/35">DOCUMENTS</span><span className="text-xs text-white/30">{docs.length}</span></div>{docs.length ? docs.map((doc) => <button key={doc.path} onClick={() => openDoc(doc)} className={"flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition " + (selectedDoc?.path === doc.path ? "bg-white/[0.08] text-white" : "text-white/55 hover:bg-white/[0.04] hover:text-white/85")}><FileText size={14} className="shrink-0" /><span className="truncate">{doc.name}</span></button>) : <p className="px-2 py-3 text-sm leading-6 text-white/40">{loading ? "Looking for docs…" : "No Markdown or text documentation files were found in this repository tree."}</p>}<a href={"https://github.com/dominionthedev/" + slug + "/tree/HEAD/docs"} target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-2 border-t border-white/10 px-2 pt-4 text-xs text-white/40 hover:text-white/80">Browse all docs on GitHub <ArrowUpRight size={12} /></a></aside><article className="world-panel min-w-0 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-9">{!selectedDoc ? <div className="py-14 text-center"><BookOpen size={28} className="mx-auto text-white/25" /><h2 className="mt-4 text-xl font-medium text-white/80">Choose a document</h2><p className="mt-2 text-sm text-white/40">Project documentation is loaded directly from its repository.</p></div> : docLoading ? <div className="flex items-center gap-3 py-12 text-white/55"><LoaderCircle size={18} className="animate-spin" /> Loading {selectedDoc.name}…</div> : <><div className="mb-6 flex items-center justify-between gap-3 border-b border-white/10 pb-4"><h2 className="text-xl font-semibold text-white">{selectedDoc.name}</h2><a href={selectedDoc.html_url ?? ("https://github.com/dominionthedev/" + slug + "/blob/HEAD/" + selectedDoc.path)} target="_blank" rel="noreferrer" className="text-xs text-white/45 hover:text-white">View source <ArrowUpRight size={12} className="inline" /></a></div><MarkdownView source={docContent} repo={slug} path={selectedDoc.path} /></>}</article></div>}
      </div>
    </section>
  );
}

/* ---------- Explorer: multi-directional world grid ---------- */
function Explorer({ onEnter }: { onEnter: (id: string) => void }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [open, setOpen] = useState<string | null>(null);
  const lock = useRef(0);
  const move = useCallback((dx: number, dy: number) => {
    setPos((p) => {
      const x = Math.min(COLS - 1, Math.max(0, p.x + dx)), y = Math.min(ROWS - 1, Math.max(0, p.y + dy));
      return y * COLS + x > projects.length - 1 ? p : { x, y };
    });
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (document.querySelector(".world-shell")) return;
      if ((e.target as HTMLElement).closest("[data-noscroll]")) return;
      const now = Date.now();
      if (now - lock.current < 900) return;
      const ax = Math.abs(e.deltaX), ay = Math.abs(e.deltaY);
      if (ax < 15 && ay < 15) return;
      lock.current = now;
      // diagonal when both axes are strong, or shift = horizontal
      const dx = e.shiftKey ? Math.sign(e.deltaY) : ax > 15 ? Math.sign(e.deltaX) : 0;
      const dy = e.shiftKey ? 0 : ay > 15 && ay > ax * 0.5 ? Math.sign(e.deltaY) : 0;
      move(dx, dy);
    };
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector(".world-shell")) return;
      if ((e.target as HTMLElement).closest("textarea,input")) return;
      const k = e.key.toLowerCase();
      const map: Record<string, [number, number]> = {
        arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
        q: [-1, -1], e: [1, -1], z: [-1, 1], c: [1, 1],
      };
      if (map[k]) { e.preventDefault(); move(...map[k]); }
      if (k === "escape") setOpen(null);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("wheel", onWheel); window.removeEventListener("keydown", onKey); };
  }, [move]);

  const idx = pos.y * COLS + pos.x;
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ perspective: "1400px" }}>
      <div className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ width: `${COLS * 100}%`, height: `${ROWS * 100}%`, transform: `translate(${(-pos.x * 100) / COLS}%, ${(-pos.y * 100) / ROWS}%)` }}>
        {projects.map((p, i) => {
          const x = i % COLS, y = Math.floor(i / COLS);
          const active = i === idx;
          return (
            <section key={p.id} style={{ ...hue(p), left: `${(x * 100) / COLS}%`, top: `${(y * 100) / ROWS}%`, width: `${100 / COLS}%`, height: `${100 / ROWS}%` }}
              className="absolute flex items-center justify-center p-10">
              <div className={`relative w-full max-w-3xl transition-all duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${active ? "opacity-100" : "opacity-0"}`}
                style={{ transform: active ? "translateZ(0) rotateX(0)" : "translateZ(-600px) rotateX(18deg)", filter: active ? "none" : "blur(12px)" }}>
                <div className="pointer-events-none absolute -inset-20 -z-10 rounded-full opacity-60 blur-3xl" style={{ background: "var(--wash)" }} />
                {active && <WorldCard p={p} i={i} expanded={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} onEnter={() => onEnter(p.id)} />}
              </div>
            </section>
          );
        })}
      </div>
      <Compass8 pos={pos} move={move} />
      <MiniMap pos={pos} setPos={setPos} />
    </div>
  );
}

function WorldCard({ p, i, expanded, onToggle, onEnter }: { p: Project; i: number; expanded: boolean; onToggle: () => void; onEnter: () => void }) {
  return (
    <div>
      <p className="animate-rise font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground" style={{ animationDelay: "100ms" }}>
        World {String(i + 1).padStart(2, "0")} · {p.year}
      </p>
      <h2 className="text-gradient animate-rise font-display text-7xl font-bold leading-none md:text-9xl" style={{ animationDelay: "200ms" }}>{p.name}</h2>
      <p className="mt-4 animate-rise text-xl text-muted-foreground" style={{ animationDelay: "320ms" }}>{p.tagline}</p>
      <div className="mt-6 flex animate-rise flex-wrap gap-2" style={{ animationDelay: "440ms" }}>
        {p.stack.map((s) => <span key={s} className="glass rounded-full px-3 py-1 font-mono text-xs">{s}</span>)}
      </div>
      <div className="mt-8 flex flex-wrap gap-3 animate-rise" style={{ animationDelay: "560ms" }}>
        <button
          onClick={onEnter}
          className="group inline-flex items-center gap-2 rounded-full px-6 py-3 font-display font-semibold text-primary-foreground transition-all duration-300 hover:scale-[1.03] hover:brightness-110 glow"
          style={{ background: "var(--hue)" }}
        >
          Enter world <ArrowUpRight size={16} />
        </button>
        <button
          onClick={onToggle}
          className="glass rounded-full px-5 py-3 font-display font-semibold transition-all hover:bg-secondary"
        >
          {expanded ? "Less info" : "Quick details"}
        </button>
      </div>
      <div className={`grid transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${expanded ? "mt-6 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="glass rounded-2xl p-6">
            <p className="text-lg leading-relaxed">{p.description}</p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {(["Stars", "Forks", "Year"] as const).map((k, j) => (
                <div key={k} className="rounded-xl bg-muted/60 p-4">
                  <div className="font-display text-3xl font-bold" style={{ color: "var(--hue)" }}>{k === "Year" ? p.year : k === "Stars" ? p.stars : p.forks}</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{k}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Compass8({ pos, move }: { pos: { x: number; y: number }; move: (x: number, y: number) => void }) {
  const dirs: [number, number, typeof ChevronUp | null, number][] = [
    [-1, -1, ChevronUp, -45], [0, -1, ChevronUp, 0], [1, -1, ChevronUp, 45],
    [-1, 0, ChevronLeft, 0], [0, 0, null, 0], [1, 0, ChevronRight, 0],
    [-1, 1, ChevronDown, 45], [0, 1, ChevronDown, 0], [1, 1, ChevronDown, -45],
  ];
  return (
    <div className="glass absolute bottom-6 right-6 grid grid-cols-3 gap-1 rounded-2xl p-2">
      {dirs.map(([dx, dy, I, r], k) => {
        const ok = I && pos.x + dx >= 0 && pos.x + dx < COLS && pos.y + dy >= 0 && pos.y + dy < ROWS;
        return I ? (
          <button key={k} disabled={!ok} onClick={() => move(dx, dy)} aria-label={`Move ${dx},${dy}`}
            className="grid h-8 w-8 place-items-center rounded-lg text-foreground transition-all hover:bg-primary hover:text-primary-foreground disabled:opacity-20 disabled:hover:bg-transparent">
            <I size={16} style={{ transform: `rotate(${r}deg)` }} />
          </button>
        ) : <div key={k} className="grid h-8 w-8 place-items-center"><div className="h-2 w-2 rounded-full bg-primary glow" /></div>;
      })}
    </div>
  );
}

function MiniMap({ pos, setPos }: { pos: { x: number; y: number }; setPos: (p: { x: number; y: number }) => void }) {
  return (
    <div className="glass absolute right-6 top-6 rounded-xl p-2">
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
        {projects.map((p, i) => {
          const x = i % COLS, y = Math.floor(i / COLS), on = x === pos.x && y === pos.y;
          return <button key={p.id} title={p.name} onClick={() => setPos({ x, y })} style={hue(p)}
            className={`h-3 w-5 rounded-sm transition-all ${on ? "scale-125 glow" : "opacity-40 hover:opacity-80"}`}>
            <span className="block h-full w-full rounded-sm" style={{ background: "var(--hue)" }} />
          </button>;
        })}
      </div>
      <p className="mt-2 text-center font-mono text-[10px] text-muted-foreground">WASD · QEZC</p>
    </div>
  );
}

/* ---------- Explorer tools ---------- */
function ToolPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"notes" | "timer" | "palette">("notes");
  // Read once before the first save effect; separate load/save effects can overwrite
  // existing notes with the initial empty string during mount.
  const [notes, setNotes] = useState(() => {
    try { return localStorage.getItem("scratchpad") ?? ""; }
    catch { return ""; }
  });
  useEffect(() => {
    try { localStorage.setItem("scratchpad", notes); }
    catch { /* Storage may be unavailable in private or restricted contexts. */ }
  }, [notes]);
  return (
    <aside data-noscroll className="glass fixed bottom-3 left-[4.5rem] top-3 z-30 flex w-80 animate-rise flex-col rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-1">
          {([["notes", NotebookPen], ["timer", Timer], ["palette", Palette]] as const).map(([t, I]) => (
            <button key={t} onClick={() => setTab(t)} aria-label={t}
              className={`grid h-8 w-8 place-items-center rounded-lg ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}><I size={15} /></button>
          ))}
        </div>
        <button onClick={onClose} aria-label="Close" className="text-muted-foreground hover:text-foreground"><X size={16} /></button>
      </div>
      {tab === "notes" && (
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Scratch your thoughts… (saved automatically)"
          className="flex-1 resize-none rounded-xl bg-muted/60 p-3 font-mono text-sm outline-none focus:ring-2 focus:ring-ring" />
      )}
      {tab === "timer" && <Pomodoro />}
      {tab === "palette" && (
        <div className="grid grid-cols-3 gap-2">
          {["mauve", "pink", "peach", "yellow", "green", "teal", "sky", "lavender", "red"].map((c) => (
            <button key={c} onClick={() => navigator.clipboard?.writeText(`var(--ctp-${c})`)} className="rounded-xl p-2 text-left text-xs transition-transform hover:scale-105"
              style={{ background: `var(--ctp-${c})`, color: "var(--ctp-crust)" }}>{c}</button>
          ))}
        </div>
      )}
    </aside>
  );
}

function Pomodoro() {
  const [left, setLeft] = useState(25 * 60);
  const [run, setRun] = useState(false);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [run]);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <div className="font-mono text-6xl text-gradient">{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</div>
      <div className="flex gap-2">
        <button onClick={() => setRun(!run)} className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">{run ? "Pause" : "Start"}</button>
        <button onClick={() => { setRun(false); setLeft(25 * 60); }} className="rounded-full bg-secondary px-4 py-2 text-sm">Reset</button>
      </div>
    </div>
  );
}

/* ---------- Desktop mode ---------- */
function Desktop({ onEnter }: { onEnter: (id: string) => void }) {
  const [wins, setWins] = useState<{ id: string; x: number; y: number; z: number }[]>([]);
  const z = useRef(1);
  const openWin = (id: string) => setWins((w) => w.some((v) => v.id === id) ? w.map((v) => v.id === id ? { ...v, z: ++z.current } : v)
    : [...w, { id, x: 260 + w.length * 40, y: 80 + w.length * 40, z: ++z.current }]);
  const drag = (id: string, e: React.PointerEvent) => {
    const w = wins.find((v) => v.id === id)!; const sx = e.clientX - w.x, sy = e.clientY - w.y;
    setWins((ws) => ws.map((v) => v.id === id ? { ...v, z: ++z.current } : v));
    const mv = (ev: PointerEvent) => setWins((ws) => ws.map((v) => v.id === id ? { ...v, x: ev.clientX - sx, y: ev.clientY - sy } : v));
    const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  return (
    <div className="relative h-full w-full">
      <div className="grid w-fit grid-cols-2 gap-4 p-8">
        {projects.map((p, i) => (
          <button key={p.id} onDoubleClick={() => onEnter(p.id)} onClick={() => openWin(p.id)} style={{ ...hue(p), animationDelay: `${i * 60}ms` }}
            className="group flex w-24 animate-rise flex-col items-center gap-2 rounded-xl p-2 transition-all hover:bg-secondary/50">
            <div className="grid h-14 w-14 place-items-center rounded-2xl font-display text-2xl font-bold text-primary-foreground transition-transform group-hover:-translate-y-1 group-hover:glow" style={{ background: "var(--hue)" }}>{p.name[0]}</div>
            <span className="text-xs">{p.name}</span>
          </button>
        ))}
      </div>
      {wins.map((w) => {
        const p = projects.find((v) => v.id === w.id)!;
        return (
          <div key={w.id} className="glass absolute w-[26rem] animate-rise overflow-hidden rounded-2xl glow" style={{ ...hue(p), left: w.x, top: w.y, zIndex: w.z }}
            onPointerDown={() => setWins((ws) => ws.map((v) => v.id === w.id ? { ...v, z: ++z.current } : v))}>
            <div onPointerDown={(e) => drag(w.id, e)} className="flex cursor-grab items-center gap-2 border-b border-border bg-muted/60 px-3 py-2 active:cursor-grabbing">
              <button onClick={() => setWins((ws) => ws.filter((v) => v.id !== w.id))} aria-label="Close" className="h-3 w-3 rounded-full bg-red" />
              <span className="h-3 w-3 rounded-full bg-yellow" /><span className="h-3 w-3 rounded-full bg-green" />
              <span className="ml-2 font-mono text-xs text-muted-foreground">~/projects/{p.id}</span>
              <Maximize2 size={12} className="ml-auto text-muted-foreground" />
            </div>
            <div className="p-5" style={{ backgroundImage: "var(--wash)" }}>
              <h3 className="text-gradient font-display text-4xl font-bold">{p.name}</h3>
              <p className="mt-1 text-muted-foreground">{p.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed">{p.description}</p>
              <div className="mt-4 flex flex-wrap gap-1">{p.stack.map((s) => <span key={s} className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs">{s}</span>)}</div>
            </div>
          </div>
        );
      })}
      <div className="glass absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 rounded-2xl p-2">
        {projects.map((p) => (
          <button key={p.id} onClick={() => openWin(p.id)} title={p.name} style={hue(p)}
            className="relative h-10 w-10 rounded-xl transition-all duration-300 hover:-translate-y-2 hover:scale-125">
            <span className="grid h-full w-full place-items-center rounded-xl font-display font-bold text-primary-foreground" style={{ background: "var(--hue)" }}>{p.name[0]}</span>
            {wins.some((w) => w.id === p.id) && <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-foreground" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Terminal mode ---------- */
function TerminalMode({ setMode, onEnter }: { setMode: (m: Mode) => void; onEnter: (id: string) => void }) {
  const [lines, setLines] = useState<{ t: string; c?: string }[]>([
    { t: "worlds-os v1.0 — catppuccin mocha", c: "var(--ctp-mauve)" },
    { t: "type `help` to begin." },
  ]);
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [lines]);
  const run = (cmd: string) => {
    const [c, arg] = cmd.trim().split(/\s+/);
    const out: { t: string; c?: string }[] = [{ t: `❯ ${cmd}`, c: "var(--ctp-green)" }];
    if (c === "help") out.push({ t: "ls · open <id> · enter <id> · stack <tech> · mode <explorer|desktop> · clear" });
    else if (c === "ls") projects.forEach((p) => out.push({ t: `${p.id.padEnd(10)} ${p.tagline}`, c: `var(--ctp-${p.accent})` }));
    else if (c === "enter") {
      const p = projects.find((v) => v.id === arg);
      if (p) { onEnter(p.id); return; }
      out.push({ t: "not found: " + (arg ?? ""), c: "var(--ctp-red)" });
    }
    else if (c === "open") {
      const p = projects.find((v) => v.id === arg);
      if (p) out.push({ t: `▌ ${p.name.toUpperCase()} (${p.year})`, c: `var(--ctp-${p.accent})` }, { t: p.description }, { t: `stack: ${p.stack.join(", ")}`, c: "var(--ctp-subtext)" });
      else out.push({ t: `not found: ${arg ?? ""}`, c: "var(--ctp-red)" });
    } else if (c === "stack") {
      const m = projects.filter((p) => p.stack.some((s) => s.toLowerCase().includes((arg ?? "").toLowerCase())));
      out.push(...(m.length ? m.map((p) => ({ t: p.id, c: `var(--ctp-${p.accent})` })) : [{ t: "no matches", c: "var(--ctp-red)" }]));
    } else if (c === "mode" && (arg === "explorer" || arg === "desktop")) { setMode(arg); return; }
    else if (c === "clear") { setLines([]); return; }
    else if (c) out.push({ t: `command not found: ${c}`, c: "var(--ctp-red)" });
    setLines((l) => [...l, ...out]);
  };
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="glass flex h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl glow">
        <div className="flex items-center gap-2 border-b border-border bg-muted/60 px-4 py-2">
          <span className="h-3 w-3 rounded-full bg-red" /><span className="h-3 w-3 rounded-full bg-yellow" /><span className="h-3 w-3 rounded-full bg-green" />
          <span className="ml-2 font-mono text-xs text-muted-foreground">zsh — worlds</span>
        </div>
        <div data-noscroll className="flex-1 overflow-y-auto p-5 font-mono text-sm" onClick={() => document.getElementById("term")?.focus()}>
          {lines.map((l, i) => <div key={i} className="animate-rise whitespace-pre-wrap" style={{ color: l.c, animationDuration: "0.4s" }}>{l.t}</div>)}
          <form onSubmit={(e) => { e.preventDefault(); run(input); setInput(""); }} className="flex items-center gap-2">
            <span className="text-green">❯</span>
            <input id="term" autoFocus value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 bg-transparent outline-none caret-mauve" aria-label="Terminal input" />
          </form>
          <div ref={end} />
        </div>
      </div>
    </div>
  );
}
