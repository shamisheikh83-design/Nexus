import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Download,
  CalendarDays,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings as SettingsIcon,
  BarChart3,
  FolderKanban,
  Zap,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategoryCounts, useMyOverdue } from "@/lib/hooks";
import { useInstall } from "@/lib/pwa";
import { roleLabel } from "@/lib/types";
import { useLookups, useSession } from "@/lib/session";
import { getDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useActions } from "./actions";
import { Avatar, CategoryIcon, Combobox, NexusMark } from "./bits";
import { DarkModeSwitch } from "./Appearance";

const COLLAPSE_KEY = "ops.sidebar.collapsed";

function Logo({ small }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <NexusMark size={32} />
      {!small && <span className="text-[15px] font-semibold tracking-tight text-navy">Nexus</span>}
    </div>
  );
}

function LocalSignIn() {
  const { signIn } = useSession();
  const people = getDB().members.filter((m) => m.is_active && m.user_id);
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="card-surface w-full max-w-sm space-y-5 p-6">
        <Logo />
        <div>
          <h1 className="page-title">Sign in</h1>
          <p className="mt-1 text-[13px] text-slate">
            Local mode: the database isn&apos;t connected, so data is saved in this browser only.
            Choose your profile to continue. Email sign-in appears once the database schema is
            applied.
          </p>
        </div>
        <ul className="space-y-2">
          {people.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => signIn(m.id)}
                className="flex min-h-12 w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left hover:bg-light-grey"
              >
                <Avatar name={m.full_name} size={32} />
                <span className="flex-1">
                  <span className="block text-[14px] font-medium">{m.full_name}</span>
                  <span className="meta">{roleLabel(m.role)}</span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

function SupabaseSignIn() {
  const { authEmail, canClaimAdmin, signInWithPassword, signUp, claimAdmin, signOut } =
    useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [code, setCode] = useState("EHT");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const err = await (creating
      ? signUp(email.trim(), password)
      : signInWithPassword(email.trim(), password));
    setMsg(err);
    setBusy(false);
  };
  // Signed in, but no team member is linked to this login yet
  if (authEmail !== null)
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="card-surface w-full max-w-sm space-y-4 p-6">
          <Logo />
          <h1 className="page-title">Almost there</h1>
          <p className="text-[13px] text-slate">
            You&apos;re signed in as <b>{authEmail}</b>, but this login isn&apos;t linked to a team
            member.
            {canClaimAdmin
              ? " No admin has signed in yet, so you can claim one of the starter admin profiles."
              : " Ask an admin to add this email to your team member profile in Settings, then sign in again."}
          </p>
          {canClaimAdmin && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setMsg(await claimAdmin(code));
              }}
              className="space-y-2"
            >
              <label htmlFor="claim" className="text-[13px] font-medium text-slate">
                Which profile are you?
              </label>
              <Combobox
                id="claim"
                ariaLabel="Admin profile"
                value={code}
                onChange={setCode}
                options={[
                  { value: "EHT", label: "Ehtisham" },
                  { value: "SM", label: "Sir Munir" },
                ]}
              />
              <Button type="submit" className="w-full max-md:min-h-11">
                Claim this profile
              </Button>
            </form>
          )}
          {msg && (
            <p role="alert" className="text-[13px] text-st-red">
              {msg}
            </p>
          )}
          <Button variant="outline" className="w-full max-md:min-h-11" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </main>
    );
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="card-surface w-full max-w-sm space-y-4 p-6">
        <Logo />
        <h1 className="page-title">{creating ? "Create account" : "Sign in"}</h1>
        <div className="space-y-1.5">
          <label htmlFor="si-email" className="text-[13px] font-medium text-slate">
            Email
          </label>
          <Input
            id="si-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="max-md:min-h-11"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="si-pw" className="text-[13px] font-medium text-slate">
            Password
          </label>
          <Input
            id="si-pw"
            type="password"
            autoComplete={creating ? "new-password" : "current-password"}
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="max-md:min-h-11"
          />
        </div>
        {msg && (
          <p role="alert" className="text-[13px] text-st-red">
            {msg}
          </p>
        )}
        <Button type="submit" disabled={busy} className="w-full max-md:min-h-11">
          {busy ? "Please wait…" : creating ? "Create account" : "Sign in"}
        </Button>
        <button
          type="button"
          onClick={() => {
            setCreating((c) => !c);
            setMsg(null);
          }}
          className="w-full text-center text-[13px] text-st-blue hover:underline"
        >
          {creating ? "I already have an account" : "First time? Create an account"}
        </button>
      </form>
    </main>
  );
}

export function SignIn() {
  const { mode } = useSession();
  return mode === "supabase" ? <SupabaseSignIn /> : <LocalSignIn />;
}

function NavItem({
  to,
  icon: I,
  label,
  badge,
  collapsed,
  search,
}: {
  to: string;
  icon: typeof Bell;
  label: string;
  badge?: number;
  collapsed: boolean;
  search?: Record<string, unknown>;
}) {
  const loc = useLocation();
  const active =
    to === "/" ? loc.pathname === "/" : loc.pathname === to || loc.pathname.startsWith(to + "/");
  return (
    <Link
      to={to}
      search={search as never}
      title={collapsed ? label : undefined}
      aria-label={label}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-medium text-slate hover:bg-light-grey",
        active && "bg-soft-blue text-navy",
        collapsed && "justify-center px-0",
      )}
    >
      <I className="size-[18px] shrink-0" strokeWidth={1.75} />
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && !!badge && (
        <span className="rounded-md bg-st-red/10 px-1.5 text-xs font-semibold text-st-red">
          {badge}
        </span>
      )}
    </Link>
  );
}

function Sidebar({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
}) {
  const { member, signOut, scope } = useSession();
  const lk = useLookups();
  const act = useActions();
  const counts = useCategoryCounts();
  const overdue = useMyOverdue();
  const loc = useLocation();
  const [catsOpen, setCatsOpen] = useState(true);
  const canCreate = scope?.role !== "user";
  const { canInstall, install } = useInstall();
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden flex-col border-r bg-card transition-[width] duration-150 md:flex",
        collapsed ? "w-16" : "w-60",
      )}
      aria-label="Primary"
    >
      <div
        className={cn(
          "flex h-14 items-center",
          collapsed ? "justify-center" : "justify-between px-4",
        )}
      >
        <Logo small={collapsed} />
        {!collapsed && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Collapse sidebar"
            onClick={() => setCollapsed(true)}
            className="size-8"
          >
            <PanelLeftClose />
          </Button>
        )}
      </div>
      {collapsed && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Expand sidebar"
          onClick={() => setCollapsed(false)}
          className="mx-auto mb-1 size-8"
        >
          <PanelLeftOpen />
        </Button>
      )}
      <div className={cn("px-3 pb-2", collapsed && "px-2")}>
        {canCreate &&
          (collapsed ? (
            <Button
              size="icon"
              aria-label="New Task"
              onClick={() => act.newTask()}
              className="w-full"
            >
              <Plus />
            </Button>
          ) : (
            <Button onClick={() => act.newTask()} className="w-full">
              <Plus />
              New Task
            </Button>
          ))}
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-3" aria-label="Main">
        <NavItem to="/" icon={LayoutDashboard} label="Dashboard" collapsed={collapsed} />
        <NavItem to="/tasks" icon={ListChecks} label="All Tasks" collapsed={collapsed} />
        <NavItem
          to="/my-tasks"
          icon={CheckSquare}
          label="My Tasks"
          badge={overdue.data}
          collapsed={collapsed}
        />
        {collapsed ? (
          <NavItem to="/categories" icon={FolderKanban} label="Categories" collapsed />
        ) : (
          <div>
            <button
              type="button"
              onClick={() => setCatsOpen((o) => !o)}
              aria-expanded={catsOpen}
              className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-medium text-slate hover:bg-light-grey"
            >
              <FolderKanban className="size-[18px]" strokeWidth={1.75} />
              <span className="flex-1 text-left">Categories</span>
              <ChevronDown
                className={cn("size-4 transition-transform", !catsOpen && "-rotate-90")}
              />
            </button>
            {catsOpen && (
              <ul className="mt-0.5 space-y-0.5">
                {lk.categories.map((c) => {
                  const active = loc.pathname === `/categories/${c.id}`;
                  return (
                    <li key={c.id}>
                      <Link
                        to="/categories/$id"
                        params={{ id: c.id }}
                        className={cn(
                          "flex h-8 items-center gap-2 rounded-lg pl-3 pr-2.5 text-[13px] text-slate hover:bg-light-grey",
                          active && "bg-soft-blue font-medium text-navy",
                        )}
                      >
                        <CategoryIcon name={c.icon} color={c.color} size={20} />
                        <span className="flex-1 truncate">{c.name}</span>
                        <span className="tnum text-xs text-muted-foreground">
                          {counts.data?.[c.id] ?? 0}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
        <NavItem to="/activity" icon={History} label="Activity History" collapsed={collapsed} />
        <NavItem to="/calendar" icon={CalendarDays} label="Calendar" collapsed={collapsed} />
        <NavItem to="/reports" icon={BarChart3} label="Reports" collapsed={collapsed} />
        <NavItem to="/settings" icon={SettingsIcon} label="Settings" collapsed={collapsed} />
      </nav>
      {canInstall && (
        <div className={cn("px-3 pb-2", collapsed && "px-2")}>
          {collapsed ? (
            <Button
              variant="outline"
              size="icon"
              aria-label="Install Nexus"
              title="Install Nexus"
              onClick={() => void install()}
              className="w-full"
            >
              <Download />
            </Button>
          ) : (
            <Button variant="outline" onClick={() => void install()} className="w-full">
              <Download />
              Install Nexus
            </Button>
          )}
        </div>
      )}
      <div className="border-t p-3">
        <div className={cn("flex items-center gap-2.5", collapsed && "flex-col")}>
          {member && <Avatar name={member.full_name} size={32} />}
          {!collapsed && member && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{member.full_name}</p>
              <p className="meta">{roleLabel(member.role)}</p>
            </div>
          )}
          {collapsed && <DarkModeSwitch compact />}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Sign out"
            title="Sign out"
            onClick={signOut}
            className="size-8"
          >
            <LogOut />
          </Button>
        </div>
        {!collapsed && <DarkModeSwitch className="mt-2.5 border-t pt-2.5" />}
      </div>
    </aside>
  );
}

function MobileBar() {
  const act = useActions();
  const nav = useNavigate();
  const loc = useLocation();
  const { signOut, member, scope } = useSession();
  const lk = useLookups();
  const [more, setMore] = useState(false);
  const canCreate = scope?.role !== "user";
  const { canInstall, install, iosHint } = useInstall();
  const tab = (to: string, Icon: typeof Bell, label: string, exact = false) => {
    const active = exact ? loc.pathname === to : loc.pathname.startsWith(to);
    return (
      <Link
        to={to}
        aria-label={label}
        className={cn(
          "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate",
          active && "text-navy",
        )}
      >
        <Icon className="size-5" strokeWidth={active ? 2 : 1.75} />
        {label}
      </Link>
    );
  };
  const go = (to: string, params?: Record<string, string>) => {
    setMore(false);
    void nav({ to, params } as never);
  };
  return (
    <>
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {tab("/", LayoutDashboard, "Dashboard", true)}
        {tab("/tasks", ListChecks, "Tasks")}
        <div className="flex flex-1 justify-center">
          {canCreate ? (
            <Button
              size="icon"
              aria-label="New Task"
              onClick={() => act.newTask()}
              className="-mt-5 size-12 rounded-full shadow-lg"
            >
              <Plus className="!size-6" />
            </Button>
          ) : (
            <span className="w-12" />
          )}
        </div>
        {tab("/my-tasks", CheckSquare, "My Tasks")}
        <button
          type="button"
          onClick={() => setMore(true)}
          className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate"
          aria-label="More"
        >
          <MoreHorizontal className="size-5" strokeWidth={1.75} />
          More
        </button>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
          <SheetHeader className="text-left">
            <SheetTitle>More</SheetTitle>
            <SheetDescription className="sr-only">Other sections</SheetDescription>
          </SheetHeader>
          <div className="mt-3 space-y-1">
            <p className="meta px-1 pt-1 font-medium uppercase tracking-wide">Categories</p>
            {lk.categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => go("/categories/$id", { id: c.id })}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-1 text-left text-[14px] hover:bg-light-grey"
              >
                <CategoryIcon name={c.icon} color={c.color} size={28} />
                {c.name}
              </button>
            ))}
            <div className="my-2 border-t" />
            {[
              ["/activity", History, "Activity History"],
              ["/calendar", CalendarDays, "Calendar"],
              ["/reports", BarChart3, "Reports"],
              ["/settings", SettingsIcon, "Settings"],
            ].map(([to, I, label]) => {
              const Icon = I as typeof Bell;
              return (
                <button
                  key={to as string}
                  type="button"
                  onClick={() => go(to as string)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-lg px-1 text-left text-[14px] hover:bg-light-grey"
                >
                  <Icon className="size-5 text-slate" strokeWidth={1.75} />
                  {label as string}
                </button>
              );
            })}
            <div className="my-2 border-t" />
            <button
              type="button"
              onClick={() => {
                setMore(false);
                act.focusQuickAdd();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-1 text-left text-[14px] hover:bg-light-grey"
            >
              <Zap className="size-5 text-slate" strokeWidth={1.75} />
              Quick Add
            </button>
            {canInstall && (
              <button
                type="button"
                onClick={() => {
                  setMore(false);
                  void install();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-1 text-left text-[14px] hover:bg-light-grey"
              >
                <Download className="size-5 text-slate" strokeWidth={1.75} />
                Install Nexus
              </button>
            )}
            {iosHint && (
              <p className="px-1 py-2 text-[13px] text-slate">
                To install Nexus on this iPhone or iPad, tap Share, then &ldquo;Add to Home
                Screen&rdquo;.
              </p>
            )}
            <DarkModeSwitch className="px-1" />
            <button
              type="button"
              onClick={signOut}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-1 text-left text-[14px] hover:bg-light-grey"
            >
              <LogOut className="size-5 text-slate" strokeWidth={1.75} />
              Sign out{member ? ` (${member.full_name})` : ""}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function Shortcuts() {
  const act = useActions();
  const { scope } = useSession();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input,textarea,select,[contenteditable=true]")) return;
      if (document.querySelector("[role=dialog],[role=alertdialog]")) return;
      if (e.key === "/") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      } else if (scope && scope.role !== "user" && (e.key === "n" || e.key === "N")) {
        e.preventDefault();
        act.newTask();
      } else if (scope && scope.role !== "user" && (e.key === "q" || e.key === "Q")) {
        e.preventDefault();
        act.focusQuickAdd();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act, scope]);
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, scope } = useSession();
  const [collapsed, setCollapsedState] = useState(false);
  useEffect(() => setCollapsedState(window.localStorage.getItem(COLLAPSE_KEY) === "1"), []);
  const setCollapsed = (c: boolean) => {
    setCollapsedState(c);
    window.localStorage.setItem(COLLAPSE_KEY, c ? "1" : "0");
  };
  if (!ready)
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-4 h-40 w-full" />
      </div>
    );
  if (!scope) return <SignIn />;
  return (
    <div className="min-h-screen">
      <Shortcuts />
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div
        className={cn(
          "min-h-screen transition-[padding] duration-150",
          collapsed ? "md:pl-16" : "md:pl-60",
        )}
      >
        {children}
      </div>
      <MobileBar />
    </div>
  );
}
