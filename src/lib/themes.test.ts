import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DARK_THEMES, LIGHT_THEMES, THEMES, contrast, palette, themeCss } from "./themes";

describe("themes", () => {
  it("has the default plus 15 light and 5 dark themes, all with unique ids and names", () => {
    expect(LIGHT_THEMES).toHaveLength(16); // 15 new light + the default Nexus theme
    expect(DARK_THEMES).toHaveLength(5);
    expect(THEMES).toHaveLength(21);
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(21);
    expect(new Set(THEMES.map((t) => t.label)).size).toBe(21);
  });

  it("keeps src/themes.generated.css in step with the definitions (run `bun run themes`)", () => {
    expect(readFileSync("src/themes.generated.css", "utf8")).toBe(themeCss());
  });

  it("gives every theme a distinct look (no two share a background)", () => {
    const light = new Set(LIGHT_THEMES.map((t) => palette(t).bg));
    const dark = new Set(DARK_THEMES.map((t) => palette(t).bg));
    expect(light.size).toBe(LIGHT_THEMES.length);
    expect(dark.size).toBe(DARK_THEMES.length);
  });

  describe.each(THEMES.map((t) => [t.label, t] as const))("%s", (_label, t) => {
    const p = palette(t);
    it("has readable text everywhere it is used", () => {
      for (const bg of [p.bg, p.surface]) {
        expect(contrast(p.navy, bg), "main text").toBeGreaterThanOrEqual(7);
        expect(contrast(p.slate, bg), "secondary text").toBeGreaterThanOrEqual(4.5);
      }
      expect(contrast(p.navy, p.lightGrey), "text on hover fill").toBeGreaterThanOrEqual(7);
      expect(contrast(p.slate, p.lightGrey), "secondary text on hover fill").toBeGreaterThanOrEqual(
        4.5,
      );
      expect(
        contrast(p.navy, p.softBlue),
        "text on selected row / active nav",
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(p.slate, p.softBlue),
        "secondary text on selected row",
      ).toBeGreaterThanOrEqual(4.5);
    });
    it("has a button colour with readable label text and a visible focus ring", () => {
      expect(contrast(p.primaryFg, p.primary), "button label").toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.primary, p.bg), "button against page").toBeGreaterThanOrEqual(3);
      expect(contrast(p.ring, p.bg), "focus ring").toBeGreaterThanOrEqual(3);
    });
    it("keeps surfaces distinguishable from the page", () => {
      expect(p.bg).not.toBe(p.surface);
      expect(contrast(p.border, p.surface)).toBeGreaterThan(1.05);
    });
  });
});
