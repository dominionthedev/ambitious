import { describe, expect, it } from "vitest";
import { snapFromPointer, snapRect, tileGrid } from "@/lib/tiling";

const area = { x: 0, y: 0, w: 1000, h: 600 };

describe("window tiling", () => {
  it("left snap takes the left half", () => {
    expect(snapRect("left", area, 0)).toEqual({ x: 0, y: 0, w: 500, h: 600 });
  });
  it("top snap maximizes", () => {
    expect(snapRect("top", area, 0)).toEqual({ x: 0, y: 0, w: 1000, h: 600 });
  });
  it("corner wins over edge when dragging", () => {
    expect(snapFromPointer(2, 2, area)).toBe("tl");
    expect(snapFromPointer(500, 300, area)).toBeNull();
  });
  it("two windows tile side by side", () => {
    expect(tileGrid(2, area, 0)).toEqual([
      { x: 0, y: 0, w: 500, h: 600 },
      { x: 500, y: 0, w: 500, h: 600 },
    ]);
  });
  it("three windows: two on top, one full-width below", () => {
    const r = tileGrid(3, area, 0);
    expect(r[2]).toEqual({ x: 0, y: 300, w: 1000, h: 300 });
  });
});
