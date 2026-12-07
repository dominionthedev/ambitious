import { accents, artworkTones, tones, type Accent } from "./palette";

export type ArtVariant = "orbit" | "horizon" | "waves" | "signal";
export const artVariants: ArtVariant[] = ["orbit", "horizon", "waves", "signal"];
export type ArtInput = { id: string; name: string; tagline: string; stack: string[]; accent: Accent; kind?: string };
export const ART_W = 1200;
export const ART_H = 630;

export function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) { hash ^= value.charCodeAt(index); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}

function rng(seed: number) {
  let value = seed;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const esc = (value: string) => value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
const f = (value: number) => value.toFixed(1);
export function secondaryAccent(pursuit: ArtInput): Accent { const others = accents.filter((accent) => accent !== pursuit.accent); return others[hashString(pursuit.id) % others.length]!; }
export function defaultVariant(pursuit: ArtInput): ArtVariant { return artVariants[hashString(pursuit.id) % artVariants.length]!; }

/** Deterministic artwork: the Pursuit's own identity always produces the same composition. */
export function pursuitArtwork(pursuit: ArtInput, variant: ArtVariant = defaultVariant(pursuit), owner = "maker"): string {
  const random = rng(hashString(pursuit.id + variant));
  const primary = tones[pursuit.accent];
  const secondary = tones[secondaryAccent(pursuit)];
  const color = artworkTones;
  let art = "";

  if (variant === "orbit") {
    const cx = ART_W * 0.74, cy = ART_H * 0.5;
    for (let index = 0; index < 7; index++) {
      const rx = 70 + index * 52, ry = rx * (0.32 + random() * 0.2), rotation = -25 + random() * 50, angle = random() * Math.PI * 2;
      art += `<g transform="rotate(${f(rotation)} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(ry)}" fill="none" stroke="${index % 2 ? secondary : primary}" stroke-opacity="${f(0.7 - index * 0.08)}" stroke-width="1.5"/><circle cx="${f(cx + Math.cos(angle) * rx)}" cy="${f(cy + Math.sin(angle) * ry)}" r="${f(3 + random() * 6)}" fill="${index % 2 ? primary : secondary}"/></g>`;
    }
    art += `<circle cx="${cx}" cy="${cy}" r="54" fill="url(#orb)"/>`;
  } else if (variant === "horizon") {
    const horizon = ART_H * 0.56, vanishingX = ART_W * 0.72;
    art += `<circle cx="${vanishingX}" cy="${horizon - 20}" r="130" fill="url(#sun)"/>`;
    for (let index = 0; index < 6; index++) art += `<rect x="${vanishingX - 140}" y="${f(horizon - 70 + index * 14)}" width="280" height="${f(2 + index * 1.2)}" fill="${color.crust}"/>`;
    for (let index = -14; index <= 14; index++) art += `<line x1="${vanishingX}" y1="${horizon}" x2="${f(vanishingX + index * 110)}" y2="${ART_H}" stroke="${primary}" stroke-opacity="0.35"/>`;
    for (let index = 1; index <= 10; index++) { const y = horizon + (ART_H - horizon) * (index / 10) ** 2; art += `<line x1="0" y1="${f(y)}" x2="${ART_W}" y2="${f(y)}" stroke="${secondary}" stroke-opacity="${f(0.15 + index * 0.04)}"/>`; }
    art += `<line x1="0" y1="${horizon}" x2="${ART_W}" y2="${horizon}" stroke="${primary}" stroke-opacity="0.8" stroke-width="2"/>`;
  } else if (variant === "waves") {
    const frequency = 0.006 + random() * 0.006;
    for (let index = 0; index < 12; index++) {
      const y = ART_H * 0.3 + index * 30, amplitude = 18 + random() * 40, phase = random() * 6;
      let path = `M0 ${f(y)}`;
      for (let x = 0; x <= ART_W; x += 24) path += ` L${x} ${f(y + Math.sin(x * frequency + phase + index * 0.4) * amplitude)}`;
      art += `<path d="${path}" fill="none" stroke="url(#ab)" stroke-opacity="${f(0.25 + (index / 12) * 0.6)}" stroke-width="2"/>`;
    }
  } else {
    const base = ART_H - 70;
    for (let index = 0; index < 26; index++) {
      const height = 30 + random() * 320, x = ART_W * 0.5 + index * 22;
      art += `<rect x="${f(x)}" y="${f(base - height)}" width="14" height="${f(height)}" rx="3" fill="${index % 3 ? primary : secondary}" fill-opacity="${f(0.3 + random() * 0.6)}"/>`;
    }
  }

  const nameSize = Math.min(124, Math.floor(980 / Math.max(4, pursuit.name.length * 0.62)) * 0.6);
  const tagline = pursuit.tagline.length > 46 ? `${pursuit.tagline.slice(0, 45)}…` : pursuit.tagline;
  let chipX = 80;
  const chips = pursuit.stack.slice(0, 5).map((item) => {
    const width = item.length * 13 + 36;
    const chip = `<g><rect x="${chipX}" y="${ART_H - 108}" width="${width}" height="40" rx="20" fill="${color.surface}" fill-opacity="0.85" stroke="${primary}" stroke-opacity="0.5"/><text x="${chipX + width / 2}" y="${ART_H - 82}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="18" fill="${color.text}">${esc(item)}</text></g>`;
    chipX += width + 12;
    return chip;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ART_W}" height="${ART_H}" viewBox="0 0 ${ART_W} ${ART_H}">
<defs>
<radialGradient id="ga" cx="${f(55 + random() * 35)}%" cy="${f(10 + random() * 40)}%" r="60%"><stop offset="0" stop-color="${primary}" stop-opacity="0.45"/><stop offset="1" stop-color="${primary}" stop-opacity="0"/></radialGradient>
<radialGradient id="gb" cx="${f(20 + random() * 30)}%" cy="100%" r="70%"><stop offset="0" stop-color="${secondary}" stop-opacity="0.35"/><stop offset="1" stop-color="${secondary}" stop-opacity="0"/></radialGradient>
<radialGradient id="orb"><stop offset="0" stop-color="${color.text}"/><stop offset="0.4" stop-color="${primary}"/><stop offset="1" stop-color="${secondary}"/></radialGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${primary}"/><stop offset="1" stop-color="${secondary}"/></linearGradient>
<linearGradient id="ab" x1="0" x2="1"><stop offset="0" stop-color="${primary}"/><stop offset="1" stop-color="${secondary}"/></linearGradient>
<linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="${color.crust}" stop-opacity="0.94"/><stop offset="0.58" stop-color="${color.crust}" stop-opacity="0.38"/><stop offset="1" stop-color="${color.crust}" stop-opacity="0"/></linearGradient>
<linearGradient id="title" x1="0" x2="1"><stop offset="0" stop-color="${color.text}"/><stop offset="1" stop-color="${primary}"/></linearGradient>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.025 0"/></filter>
</defs>
<rect width="${ART_W}" height="${ART_H}" fill="${color.crust}"/><rect width="${ART_W}" height="${ART_H}" fill="url(#ga)"/><rect width="${ART_W}" height="${ART_H}" fill="url(#gb)"/>
${art}<rect width="${ART_W}" height="${ART_H}" fill="url(#shade)"/><rect width="${ART_W}" height="${ART_H}" filter="url(#grain)"/>
<text x="80" y="96" font-family="IBM Plex Mono, monospace" font-size="20" fill="${color.subtext}">ambitious / @${esc(owner)} / <tspan fill="${primary}">${esc(pursuit.kind ?? "pursuit")}</tspan></text>
<text x="76" y="${f(ART_H * 0.5)}" font-family="Fraunces, Georgia, serif" font-weight="500" font-size="${f(nameSize)}" letter-spacing="-2" fill="url(#title)">${esc(pursuit.name)}</text>
<text x="80" y="${f(ART_H * 0.5 + 58)}" font-family="Manrope, sans-serif" font-size="32" fill="${color.subtext}">${esc(tagline)}</text>
${chips}<rect x="0" y="${ART_H - 6}" width="${ART_W}" height="6" fill="url(#ab)"/></svg>`;
}

export const projectArtwork = pursuitArtwork;
export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export async function svgToPngBlob(svg: string, scale = 1): Promise<Blob> {
  const image = new Image();
  image.src = svgDataUrl(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = ART_W * scale;
  canvas.height = ART_H * scale;
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG export failed")), "image/png"));
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
