export type Rect = { x: number; y: number; w: number; h: number };
export type Snap = "left" | "right" | "top" | "tl" | "tr" | "bl" | "br";

/** Rectangle for a snap zone inside the usable desktop area. "top" means maximize. */
export function snapRect(s: Snap, a: Rect, gap = 8): Rect {
  const hw = (a.w - gap * 3) / 2;
  const hh = (a.h - gap * 3) / 2;
  const fw = a.w - gap * 2;
  const fh = a.h - gap * 2;
  const L = a.x + gap;
  const R = a.x + gap * 2 + hw;
  const T = a.y + gap;
  const B = a.y + gap * 2 + hh;
  switch (s) {
    case "top": return { x: L, y: T, w: fw, h: fh };
    case "left": return { x: L, y: T, w: hw, h: fh };
    case "right": return { x: R, y: T, w: hw, h: fh };
    case "tl": return { x: L, y: T, w: hw, h: hh };
    case "tr": return { x: R, y: T, w: hw, h: hh };
    case "bl": return { x: L, y: B, w: hw, h: hh };
    case "br": return { x: R, y: B, w: hw, h: hh };
  }
}

/** Which snap zone a dragged pointer is hovering, if any. Corners win over edges. */
export function snapFromPointer(px: number, py: number, a: Rect, edge = 28): Snap | null {
  const l = px <= a.x + edge;
  const r = px >= a.x + a.w - edge;
  const t = py <= a.y + edge;
  const b = py >= a.y + a.h - edge;
  if (t && l) return "tl";
  if (t && r) return "tr";
  if (b && l) return "bl";
  if (b && r) return "br";
  if (l) return "left";
  if (r) return "right";
  if (t) return "top";
  return null;
}

/** Tile n windows in a balanced grid; the last row stretches to fill. */
export function tileGrid(n: number, a: Rect, gap = 8): Rect[] {
  if (n <= 0) return [];
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const h = (a.h - gap * (rows + 1)) / rows;
  const out: Rect[] = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? n - cols * (rows - 1) : cols;
    const col = i - row * cols;
    const w = (a.w - gap * (inRow + 1)) / inRow;
    out.push({ x: a.x + gap + col * (w + gap), y: a.y + gap + row * (h + gap), w, h });
  }
  return out;
}

/** Keep a window's title bar reachable inside the area. */
export function clampRect(r: Rect, a: Rect): Rect {
  const w = Math.min(r.w, a.w);
  const h = Math.min(r.h, a.h);
  return {
    w, h,
    x: Math.min(Math.max(r.x, a.x - w + 80), a.x + a.w - 80),
    y: Math.min(Math.max(r.y, a.y), a.y + a.h - 40),
  };
}
