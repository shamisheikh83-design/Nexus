import { Link } from "@tanstack/react-router";
import { Check, LayoutGrid, Moon, RotateCcw, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { activeThemeId, chooseTheme, toggleDarkMode, useAppearance } from "@/lib/appearance";
import { DEFAULT_STYLE, isStyle } from "@/lib/dashboardLayout";
import { usePrefs } from "@/lib/session";
import { DARK_THEMES, LIGHT_THEMES, palette, type ThemeDef } from "@/lib/themes";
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
  title,
  hint,
  themes,
  selected,
  current,
}: {
  title: string;
  hint: string;
  themes: ThemeDef[];
  selected: string;
  current: string;
}) {
  return (
    <section className="card-surface p-4">
      <h3 className="section-title">{title}</h3>
      <p className="meta mb-3">{hint}</p>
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
    </section>
  );
}

/** Settings > Appearance: available to everyone, applies to this device (and, for the dashboard, this login). */
export function AppearancePanel() {
  const a = useAppearance();
  const [prefs, setPrefs] = usePrefs();
  const styleId = isStyle(prefs.dashStyle) ? prefs.dashStyle : DEFAULT_STYLE;
  return (
    <div className="space-y-4">
      <section className="card-surface p-4">
        <DarkModeSwitch className="text-[14px]" />
        <p className="meta mt-1">
          Dark mode uses your chosen dark theme; switching it off returns to your chosen light
          theme. You can also flip it from the sidebar, next to your name.
        </p>
      </section>
      <ThemeGroup
        title="Light themes"
        hint="Soft mid-tone colours. The Nexus default is the original look."
        themes={LIGHT_THEMES}
        selected={a.light}
        current={activeThemeId(a)}
      />
      <ThemeGroup
        title="Dark themes"
        hint="Choosing one turns dark mode on."
        themes={DARK_THEMES}
        selected={a.dark}
        current={activeThemeId(a)}
      />
      <section className="card-surface space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="section-title">Dashboard cards</h3>
            <p className="meta">
              Move and resize the cards, and pick how they look. Saved for your login on this
              device.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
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
        </div>
        <CardStylePicker styleId={styleId} onStyle={(id) => setPrefs({ dashStyle: id })} />
      </section>
    </div>
  );
}
