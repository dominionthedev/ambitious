import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Compass, Monitor, Terminal, NotebookPen, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  X, Maximize2, Timer, Palette,
} from "lucide-react";
import { projects, type Project } from "@/data/projects";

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
  const current = projects[0]!;
  return (
    <main className={`relative h-screen w-screen overflow-hidden transition-[background] duration-700 ${modeBg[mode]}`} style={hue(current)}>
      <div key={mode} className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 animate-wash animate-pulse-glow" style={{ background: "var(--wash)" }} />
      <Sidebar mode={mode} setMode={setMode} pad={pad} setPad={setPad} />
      <div key={mode + "-v"} className="absolute inset-0 pl-16 animate-rise">
        {mode === "explorer" && <Explorer />}
        {mode === "desktop" && <Desktop />}
        {mode === "terminal" && <TerminalMode setMode={setMode} />}
      </div>
      {pad && mode === "explorer" && <ToolPanel onClose={() => setPad(false)} />}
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

/* ---------- Explorer: multi-directional world grid ---------- */
function Explorer() {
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
                {active && <WorldCard p={p} i={i} expanded={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} />}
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

function WorldCard({ p, i, expanded, onToggle }: { p: Project; i: number; expanded: boolean; onToggle: () => void }) {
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
      <button onClick={onToggle} className="mt-8 animate-rise rounded-full px-6 py-3 font-display font-semibold text-primary-foreground transition-all hover:scale-105 glow"
        style={{ animationDelay: "560ms", background: "var(--hue)" }}>
        {expanded ? "Collapse" : "Expand world"}
      </button>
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
function Desktop() {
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
          <button key={p.id} onDoubleClick={() => openWin(p.id)} onClick={() => openWin(p.id)} style={{ ...hue(p), animationDelay: `${i * 60}ms` }}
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
function TerminalMode({ setMode }: { setMode: (m: Mode) => void }) {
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
    if (c === "help") out.push({ t: "ls · open <id> · stack <tech> · mode <explorer|desktop> · clear" });
    else if (c === "ls") projects.forEach((p) => out.push({ t: `${p.id.padEnd(10)} ${p.tagline}`, c: `var(--ctp-${p.accent})` }));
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
