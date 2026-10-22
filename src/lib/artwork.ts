import { accents, ctp, type Accent } from "./palette";

export type ArtVariant = "orbit" | "horizon" | "waves" | "signal";
export const artVariants: ArtVariant[] = ["orbit", "horizon", "waves", "signal"];
export type ArtInput = { id: string; name: string; tagline: string; stack: string[]; accent: Accent };

// 1200×630 is the standard social card (Open Graph / X / LinkedIn).
export const ART_W = 1200;
export const ART_H = 630;

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const f = (n: number) => n.toFixed(1);

export function secondaryAccent(p: ArtInput): Accent {
  const others = accents.filter((a) => a !== p.accent);
  return others[hashString(p.id) % others.length]!;
}

export function defaultVariant(p: ArtInput): ArtVariant {
  return artVariants[hashString(p.id) % artVariants.length]!;
}

/** Deterministic SVG social card for a project: same input, same art. */
export function projectArtwork(p: ArtInput, variant: ArtVariant = defaultVariant(p), owner = "dominionthedev"): string {
  const W = ART_W, H = ART_H;
  const r = rng(hashString(p.id + variant));
  const a = ctp[p.accent];
  const b = ctp[secondaryAccent(p)];
  let art = "";

  if (variant === "orbit") {
    const cx = W * 0.74, cy = H * 0.5;
    for (let i = 0; i < 7; i++) {
      const rx = 70 + i * 52, ry = rx * (0.32 + r() * 0.2), rot = -25 + r() * 50, t = r() * Math.PI * 2;
      art += `<g transform="rotate(${f(rot)} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(ry)}" fill="none" stroke="${i % 2 ? b : a}" stroke-opacity="${f(0.7 - i * 0.08)}" stroke-width="1.5"/><circle cx="${f(cx + Math.cos(t) * rx)}" cy="${f(cy + Math.sin(t) * ry)}" r="${f(3 + r() * 6)}" fill="${i % 2 ? a : b}"/></g>`;
    }
    art += `<circle cx="${cx}" cy="${cy}" r="54" fill="url(#orb)"/>`;
  } else if (variant === "horizon") {
    const hz = H * 0.56, vx = W * 0.72;
    art += `<circle cx="${vx}" cy="${hz - 20}" r="130" fill="url(#sun)"/>`;
    for (let i = 0; i < 6; i++) art += `<rect x="${vx - 140}" y="${f(hz - 70 + i * 14)}" width="280" height="${f(2 + i * 1.2)}" fill="${ctp.crust}"/>`;
    for (let i = -14; i <= 14; i++) art += `<line x1="${vx}" y1="${hz}" x2="${f(vx + i * 110)}" y2="${H}" stroke="${a}" stroke-opacity="0.35"/>`;
    for (let i = 1; i <= 10; i++) { const y = hz + (H - hz) * (i / 10) ** 2; art += `<line x1="0" y1="${f(y)}" x2="${W}" y2="${f(y)}" stroke="${b}" stroke-opacity="${f(0.15 + i * 0.04)}"/>`; }
    art += `<line x1="0" y1="${hz}" x2="${W}" y2="${hz}" stroke="${a}" stroke-opacity="0.8" stroke-width="2"/>`;
  } else if (variant === "waves") {
    const fq = 0.006 + r() * 0.006;
    for (let i = 0; i < 12; i++) {
      const y0 = H * 0.3 + i * 30, amp = 18 + r() * 40, ph = r() * 6;
      let d = `M0 ${f(y0)}`;
      for (let x = 0; x <= W; x += 24) d += ` L${x} ${f(y0 + Math.sin(x * fq + ph + i * 0.4) * amp)}`;
      art += `<path d="${d}" fill="none" stroke="url(#ab)" stroke-opacity="${f(0.25 + (i / 12) * 0.6)}" stroke-width="2"/>`;
    }
  } else {
    const base = H - 70;
    for (let i = 0; i < 26; i++) {
      const h = 30 + r() * 320, x = W * 0.5 + i * 22;
      art += `<rect x="${f(x)}" y="${f(base - h)}" width="14" height="${f(h)}" rx="3" fill="${i % 3 ? a : b}" fill-opacity="${f(0.3 + r() * 0.6)}"/>`;
    }
    for (let i = 0; i < 40; i++) art += `<rect x="${f(W * 0.5 + r() * W * 0.5)}" y="${f(40 + r() * 200)}" width="6" height="6" fill="${ctp.text}" fill-opacity="${f(r() * 0.4)}"/>`;
  }

  const nameSize = Math.min(124, Math.floor(980 / Math.max(4, p.name.length * 0.62)) * 0.6);
  const tagline = p.tagline.length > 46 ? p.tagline.slice(0, 45) + "…" : p.tagline;
  let cx = 80;
  const chips = p.stack.slice(0, 5).map((s) => {
    const w = s.length * 13 + 36;
    const g = `<g><rect x="${cx}" y="${H - 108}" width="${w}" height="40" rx="20" fill="${ctp.surface0}" fill-opacity="0.85" stroke="${a}" stroke-opacity="0.5"/><text x="${cx + w / 2}" y="${H - 82}" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="18" fill="${ctp.text}">${esc(s)}</text></g>`;
    cx += w + 12;
    return g;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<radialGradient id="ga" cx="${f(55 + r() * 35)}%" cy="${f(10 + r() * 40)}%" r="60%"><stop offset="0" stop-color="${a}" stop-opacity="0.45"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
<radialGradient id="gb" cx="${f(20 + r() * 30)}%" cy="100%" r="70%"><stop offset="0" stop-color="${b}" stop-opacity="0.35"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
<radialGradient id="orb"><stop offset="0" stop-color="${ctp.text}"/><stop offset="0.4" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="ab" x1="0" x2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="${ctp.crust}" stop-opacity="0.92"/><stop offset="0.55" stop-color="${ctp.crust}" stop-opacity="0.4"/><stop offset="1" stop-color="${ctp.crust}" stop-opacity="0"/></linearGradient>
<linearGradient id="title" x1="0" x2="1"><stop offset="0" stop-color="${ctp.text}"/><stop offset="1" stop-color="${a}"/></linearGradient>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.07 0"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="${ctp.crust}"/>
<rect width="${W}" height="${H}" fill="url(#ga)"/><rect width="${W}" height="${H}" fill="url(#gb)"/>
${art}
<rect width="${W}" height="${H}" fill="url(#shade)"/>
<rect width="${W}" height="${H}" filter="url(#grain)"/>
<text x="80" y="96" font-family="JetBrains Mono, ui-monospace, monospace" font-size="20" fill="${ctp.subtext}">◆ prism / ${esc(owner)} / <tspan fill="${a}">${esc(p.id)}</tspan></text>
<text x="76" y="${f(H * 0.5)}" font-family="Space Grotesk, DM Sans, system-ui, sans-serif" font-weight="700" font-size="${f(nameSize)}" letter-spacing="-2" fill="url(#title)">${esc(p.name)}</text>
<text x="80" y="${f(H * 0.5 + 58)}" font-family="DM Sans, system-ui, sans-serif" font-size="32" fill="${ctp.subtext}">${esc(tagline)}</text>
${chips}
<rect x="0" y="${H - 6}" width="${W}" height="6" fill="url(#ab)"/>
</svg>`;
}

export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export async function svgToPngBlob(svg: string, scale = 1): Promise<Blob> {
  const img = new Image();
  img.src = svgDataUrl(svg);
  await img.decode();
  const c = document.createElement("canvas");
  c.width = ART_W * scale;
  c.height = ART_H * scale;
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((bl) => (bl ? res(bl) : rej(new Error("PNG export failed"))), "image/png"));
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const el = document.createElement("a");
  el.href = url;
  el.download = name;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
