import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { byId, getDB, getVersion, subscribe } from "./store";
import type { Member, Scope } from "./types";

const SESSION_KEY = "ops.session";
const PREF_KEY = "ops.prefs.";

export function useDBVersion() {
  return useSyncExternalStore(subscribe, getVersion, () => 0);
}
/** Active lookups, re-derived whenever the store changes. */
export function useLookups() {
  const v = useDBVersion();
  return useMemo(() => {
    const d = getDB();
    const active = <T extends { is_active: boolean; sort_order?: number }>(a: T[]) =>
      a.filter((x) => x.is_active).sort((x, y) => (x.sort_order ?? 0) - (y.sort_order ?? 0));
    return {
      companies: active(d.companies),
      categories: active(d.categories),
      statuses: active(d.statuses),
      priorities: d.priorities.filter((p) => p.is_active).sort((a, b) => a.rank - b.rank),
      members: d.members.filter((m) => m.is_active),
      allCompanies: d.companies,
      allCategories: d.categories,
      allStatuses: d.statuses,
      allPriorities: d.priorities,
      allMembers: d.members,
      settings: d.settings,
      v,
    };
  }, [v]);
}

interface Session {
  ready: boolean;
  member: Member | null;
  scope: Scope | null;
  signIn: (id: string) => void;
  signOut: () => void;
}
const Ctx = createContext<Session>({
  ready: false,
  member: null,
  scope: null,
  signIn: () => {},
  signOut: () => {},
});
export const useSession = () => useContext(Ctx);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [memberId, setMemberId] = useState<string | null>(null);
  const v = useDBVersion();
  useEffect(() => {
    getDB();
    setMemberId(window.localStorage.getItem(SESSION_KEY));
    setReady(true);
  }, []);
  const member = useMemo(() => {
    if (!ready || !memberId) return null;
    const m = byId(getDB().members, memberId);
    return m && m.is_active && m.user_id ? m : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, memberId, v]);
  const scope = useMemo<Scope | null>(
    () => (member ? { role: member.role, memberId: member.id } : null),
    [member],
  );
  const signIn = useCallback((id: string) => {
    window.localStorage.setItem(SESSION_KEY, id);
    setMemberId(id);
  }, []);
  const signOut = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    setMemberId(null);
  }, []);
  const value = useMemo(
    () => ({ ready, member, scope, signIn, signOut }),
    [ready, member, scope, signIn, signOut],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* Per-user preferences (columns, density, last category, recent assignees) */
export interface Prefs {
  columns: string[];
  density: "comfortable" | "compact";
  lastCategory?: string;
  recentAssignees: string[];
}
export const ALL_COLUMNS = [
  "code",
  "task",
  "category",
  "company",
  "assignee",
  "priority",
  "status",
  "latest",
  "due",
  "flag",
  "days",
] as const;
const DEFAULT_PREFS: Prefs = {
  columns: [...ALL_COLUMNS],
  density: "comfortable",
  recentAssignees: [],
};
export function loadPrefs(id: string | undefined): Prefs {
  if (!id || typeof window === "undefined") return DEFAULT_PREFS;
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(window.localStorage.getItem(PREF_KEY + id) ?? "{}") };
  } catch {
    return DEFAULT_PREFS;
  }
}
export function usePrefs() {
  const { member } = useSession();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  useEffect(() => {
    setPrefs(loadPrefs(member?.id));
  }, [member?.id]);
  const update = useCallback(
    (patch: Partial<Prefs>) => {
      setPrefs((p) => {
        const n = { ...p, ...patch };
        if (member) window.localStorage.setItem(PREF_KEY + member.id, JSON.stringify(n));
        return n;
      });
    },
    [member],
  );
  return [prefs, update] as const;
}
export function rememberUse(
  memberId: string | undefined,
  patch: { category?: string; assignee?: string },
) {
  if (!memberId) return;
  const p = loadPrefs(memberId);
  if (patch.category) p.lastCategory = patch.category;
  if (patch.assignee)
    p.recentAssignees = [
      patch.assignee,
      ...p.recentAssignees.filter((x) => x !== patch.assignee),
    ].slice(0, 6);
  window.localStorage.setItem(PREF_KEY + memberId, JSON.stringify(p));
}
