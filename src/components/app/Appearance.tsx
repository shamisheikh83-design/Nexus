import { Link } from "@tanstack/react-router";
import { Check, LayoutGrid, Moon, RotateCcw, Sun, PackGlyph, ICON_PACKS } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DOCKS,
  activeThemeId,
  chooseTheme,
  setBackground,
  setDock,
  setIconPack,
  toggleDarkMode,
  useAppearance,
  type Dock,
} from "@/lib/appearance";
import { DEFAULT_STYLE, isStyle } from "@/lib/dashboardLayout";
import { usePrefs } from "@/lib/session";
import {
  BACKGROUNDS,
  DARK_THEMES,
  LIGHT_THEMES,
  backgroundColor,
  palette,
  type ThemeDef,
} from "@/lib/themes";
import { CollapsibleSection } from "./Section";
import { cn } from "@/lib/utils";
import { CardStylePicker } from "./DashboardGrid";

/** Dark mode on/off. `compact` is an icon-only button for the collapsed sidebar. */
export function DarkModeSwitch({ compact, className }: { compact?: boolean; className?: string }) {
  const a = useAppearance();
  const dark = a.mode === "dark";
  if (compact)
    return (
      <Button
        variant="ghost"
        size="icon"
        role="switch"
        aria-checked={dark}
        aria-label="Dark mode"
        title={dark ? "Dark mode: on" : "Dark mode: off"}
        onClick={() => toggleDarkMode(!dark)}
        className={cn("size-8", className)}
      >
        {dark ? <Moon /> : <Sun />}
      </Button>
    );
  return (
    <label
      className={cn(
        "flex min-h-8 cursor-pointer items-center justify-between gap-2.5 text-[13px] font-medium text-slate max-md:min-h-11",
        className,
      )}
    >
      <span className="flex items-center gap-2">
        {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
        Dark mode
        <span className="meta">{dark ? "On" : "Off"}</span>
      </span>
      <Switch checked={dark} onCheckedChange={toggleDarkMode} aria-label="Dark mode" />
    </label>
  );
}

/** A tiny preview of a theme drawn with its own colours. */
function ThemePreview({ t }: { t: ThemeDef }) {
  const p = palette(t);
  return (
    <div
      className="flex h-[58px] overflow-hidden rounded-md border"
      style={{ background: p.bg, borderColor: p.border }}
      aria-hidden
    >
      <div
        className="w-[26%] space-y-1 p-1.5"
        style={{ background: p.surface, borderRight: `1px solid ${p.border}` }}
      >
        <div className="h-1.5 rounded-sm" style={{ background: p.softBlue }} />
        <div className="h-1.5 w-4/5 rounded-sm" style={{ background: p.lightGrey }} />
        <div className="h-1.5 w-3/5 rounded-sm" style={{ background: p.lightGrey }} />
      </div>
      <div className="flex-1 space-y-1 p-1.5">
        <div className="flex gap-1">
          <div className="h-3 w-7 rounded-sm" style={{ background: p.primary }} />
          <div
            className="h-3 flex-1 rounded-sm"
            style={{ background: p.surface, border: `1px solid ${p.border}` }}
          />
        </div>
        <div
          className="rounded-sm p-1"
          style={{ background: p.surface, border: `1px solid ${p.border}` }}
        >
          <div className="h-1 w-2/3 rounded-sm" style={{ background: p.navy }} />
          <div className="mt-1 h-1 w-1/2 rounded-sm" style={{ background: p.slate }} />
        </div>
      </div>
    </div>
  );
}

function ThemeGroup({
  id,
  title,
  hint,
  themes,
  selected,
  current,
}: {
  id: string;
  title: string;
  hint: string;
  themes: ThemeDef[];
  selected: string;
  current: string;
}) {
  return (
    <CollapsibleSection id={id} title={title} hint={hint}>
      <div
        role="radiogroup"
        aria-label={title}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {themes.map((t) => {
          const on = t.id === selected;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => chooseTheme(t.id)}
              className={cn(
                "rounded-lg border p-1.5 text-left transition-colors hover:bg-light-grey/60 max-md:min-h-11",
                on ? "border-st-blue ring-2 ring-st-blue/40" : "border-border",
              )}
            >
              <ThemePreview t={t} />
              <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5 text-[12.5px] font-medium">
                {t.label}
                {on && (
                  <Check
                    className="size-3.5 text-st-blue"
                    aria-label={t.id === current ? "In use" : "Selected"}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </CollapsibleSection>
  );
}

const SAMPLE_ICONS = [
  "LayoutDashboard",
  "ListChecks",
  "CalendarDays",
  "BarChart3",
  "Settings",
  "Bell",
  "Users",
  "Search",
];

function IconPackPicker() {
  const a = useAppearance();
  return (
    <div
      role="radiogroup"
      aria-label="Icon pack"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {ICON_PACKS.map((p) => {
        const on = p.id === a.icons;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setIconPack(p.id)}
            className={cn(
              "rounded-lg border p-3 text-left transition-colors hover:bg-light-grey/60 max-md:min-h-11",
              on ? "border-st-blue ring-2 ring-st-blue/40" : "border-border",
            )}
          >
            <span className="flex items-center justify-between text-[13.5px] font-semibold">
              {p.label}
              {on && <Check className="size-4 text-st-blue" aria-label="In use" />}
            </span>
            <span className="meta mb-2 block">{p.hint}</span>
            <span
              className="flex flex-wrap gap-2 text-slate"
              style={
                p.accent ? { color: `color-mix(in srgb, ${p.accent} 72%, var(--navy))` } : undefined
              }
            >
              {SAMPLE_ICONS.map((n) => (
                <PackGlyph key={n} name={n} pack={p} className="size-5" />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function BackgroundPicker() {
  const a = useAppearance();
  const opts = [{ id: "theme", label: "Theme default", h: 0, s: 0 }, ...BACKGROUNDS];
  return (
    <div
      role="radiogroup"
      aria-label="Background colour"
      className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7"
    >
      {opts.map((b) => {
        const on = a.bg === b.id;
        const color =
          b.id === "theme"
            ? palette({ id: "x", label: "", mode: a.mode, h: 0, s: 0 }).bg
            : backgroundColor(b, a.mode);
        return (
          <button
            key={b.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={b.label}
            onClick={() => setBackground(b.id)}
            className={cn(
              "rounded-lg border p-1.5 text-left transition-colors hover:bg-light-grey/60 max-md:min-h-11",
              on ? "border-st-blue ring-2 ring-st-blue/40" : "border-border",
            )}
          >
            <span
              className="block h-10 rounded-md border"
              style={
                b.id === "theme"
                  ? {
                      background:
                        "repeating-linear-gradient(45deg, var(--background), var(--background) 6px, var(--light-grey) 6px, var(--light-grey) 12px)",
                    }
                  : { background: color }
              }
              aria-hidden
            />
            <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5 text-[12.5px] font-medium">
              {b.label}
              {on && <Check className="size-3.5 text-st-blue" aria-hidden />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const DOCK_TEXT: Record<Dock, string> = {
  left: "Left",
  right: "Right",
  top: "Top",
  bottom: "Bottom",
};
function DockPicker() {
  const a = useAppearance();
  return (
    <div
      role="radiogroup"
      aria-label="Panel position"
      className="grid grid-cols-2 gap-3 sm:grid-cols-4"
    >
      {DOCKS.map((d) => {
        const on = a.dock === d;
        const bar =
          d === "left"
            ? "inset-y-0 left-0 w-1/4"
            : d === "right"
              ? "inset-y-0 right-0 w-1/4"
              : d === "top"
                ? "inset-x-0 top-0 h-1/4"
                : "inset-x-0 bottom-0 h-1/4";
        return (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setDock(d)}
            className={cn(
              "rounded-lg border p-1.5 text-left transition-colors hover:bg-light-grey/60 max-md:min-h-11",
              on ? "border-st-blue ring-2 ring-st-blue/40" : "border-border",
            )}
          >
            <span
              className="relative block h-14 overflow-hidden rounded-md border bg-background"
              aria-hidden
            >
              <span className={cn("absolute bg-sidebar-accent", bar)} />
            </span>
            <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5 text-[12.5px] font-medium">
              {DOCK_TEXT[d]}
              {on && <Check className="size-3.5 text-st-blue" aria-hidden />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Settings > Appearance: available to everyone, applies to this device (and, for the dashboard, this login). */
export function AppearancePanel() {
  const a = useAppearance();
  const [prefs, setPrefs] = usePrefs();
  const styleId = isStyle(prefs.dashStyle) ? prefs.dashStyle : DEFAULT_STYLE;
  return (
    <div className="space-y-4">
      <CollapsibleSection id="ap-mode" title="Dark mode" hint="On or off, for this device">
        <DarkModeSwitch className="text-[14px]" />
        <p className="meta mt-1">
          Dark mode uses your chosen dark theme; switching it off returns to your chosen light
          theme. You can also flip it from the navigation panel, next to your name.
        </p>
      </CollapsibleSection>
      <ThemeGroup
        id="ap-light"
        title="Light themes"
        hint="Soft mid-tone colours. The Nexus default is the original look."
        themes={LIGHT_THEMES}
        selected={a.light}
        current={activeThemeId(a)}
      />
      <ThemeGroup
        id="ap-dark"
        title="Dark themes"
        hint="Choosing one turns dark mode on."
        themes={DARK_THEMES}
        selected={a.dark}
        current={activeThemeId(a)}
      />
      <CollapsibleSection
        id="ap-bg"
        title="Background colours"
        hint="The page behind the cards. Themes colour everything else, including the navigation panel."
      >
        <BackgroundPicker />
      </CollapsibleSection>
      <CollapsibleSection
        id="ap-dock"
        title="Navigation panel position"
        hint="Dock the panel to the left, right, top or bottom of the screen (phones always use the bottom bar)"
      >
        <DockPicker />
      </CollapsibleSection>
      <CollapsibleSection
        id="ap-icons"
        title="Icon packs"
        hint="Restyle every icon in the app. Packs use open-licensed icon sets in each system's style."
      >
        <IconPackPicker />
      </CollapsibleSection>
      <CollapsibleSection
        id="ap-cards"
        title="Dashboard cards"
        hint="Move and resize the cards, and pick how they look. Saved for your login on this device."
      >
        <div className="mb-3 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/" search={{ edit: true } as never}>
              <LayoutGrid />
              Edit dashboard layout
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => setPrefs({ dashLayout: undefined, dashStyle: undefined })}
          >
            <RotateCcw />
            Reset layout and style
          </Button>
        </div>
        <CardStylePicker styleId={styleId} onStyle={(id) => setPrefs({ dashStyle: id })} />
      </CollapsibleSection>
    </div>
  );
}
