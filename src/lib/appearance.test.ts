import { describe, expect, it } from "vitest";
import { DOCKS, normalize } from "./appearance";
import { ICON_PACKS, iconPackById } from "./iconPacks";

describe("appearance settings", () => {
  it("falls back to safe defaults for missing or damaged saved values", () => {
    expect(normalize(undefined)).toEqual({
      mode: "light",
      light: "nexus",
      dark: "midnight",
      icons: "windows",
      bg: "theme",
      dock: "left",
    });
    const bad = normalize({
      mode: "x",
      light: "nope",
      icons: "zzz",
      bg: "zzz",
      dock: "diagonal",
    } as never);
    expect(bad.icons).toBe("windows");
    expect(bad.bg).toBe("theme");
    expect(bad.dock).toBe("left");
  });
  it("keeps valid choices", () => {
    const a = normalize({
      mode: "dark",
      dark: "plum",
      icons: "centos",
      bg: "mint",
      dock: "bottom",
    });
    expect(a).toMatchObject({
      mode: "dark",
      dark: "plum",
      icons: "centos",
      bg: "mint",
      dock: "bottom",
    });
  });
  it("can dock the panel on all four sides", () => {
    expect([...DOCKS].sort()).toEqual(["bottom", "left", "right", "top"]);
  });
  it("offers the seven icon packs, Windows 11 first and as the default", () => {
    expect(ICON_PACKS.map((p) => p.id)).toEqual([
      "windows",
      "macos",
      "glass",
      "linux",
      "fedora",
      "centos",
      "classic",
    ]);
    expect(iconPackById("nope").id).toBe("windows");
    expect(iconPackById("windows").set).toBe("fluent");
  });
});
