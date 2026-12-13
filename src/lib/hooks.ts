import {
  keepPreviousData,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useSession } from "./session";
import * as Q from "./queries";
import * as S from "./store";
import type { SortKey, TaskFilters, TaskView } from "./types";

export const DATA = "data";
export const invalidateData = (qc: QueryClient) => qc.invalidateQueries({ queryKey: [DATA] });

function useScopeKey() {
  const { scope } = useSession();
  return { scope, k: [scope?.role, scope?.memberId] as const };
}

export function useTasks(
  filters: TaskFilters,
  sort: SortKey,
  dir: "asc" | "desc",
  page: number,
  pageSize = 50,
) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "tasks", ...k, filters, sort, dir, page, pageSize],
    queryFn: () => S.queryTasks(scope!, filters, { sort, dir, page, pageSize }),
    enabled: !!scope,
    placeholderData: keepPreviousData,
  });
}
export function useTask(code: string) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "task", ...k, code],
    queryFn: () => S.getTaskByCode(scope!, code),
    enabled: !!scope,
  });
}
export function useTimeline(taskId: string | undefined) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "timeline", ...k, taskId],
    queryFn: () => S.feedFor(scope!, taskId),
    enabled: !!scope && !!taskId,
  });
}
export function useFeed() {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "feed", ...k],
    queryFn: () => S.feedFor(scope!),
    enabled: !!scope,
  });
}
export function useDashboard(f: Q.DashFilters) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "dash", ...k, f],
    queryFn: () => Q.dashboard(scope!, f),
    enabled: !!scope,
    placeholderData: keepPreviousData,
  });
}
export function useCategoryStats(id: string) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "catstats", ...k, id],
    queryFn: () => Q.categoryStats(scope!, id),
    enabled: !!scope,
  });
}
export function useCategoryCounts() {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "catcounts", ...k],
    queryFn: () => Q.categoryOpenCounts(scope!),
    enabled: !!scope,
  });
}
export function useMyOverdue() {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "myoverdue", ...k],
    queryFn: () => Q.myOverdueCount(scope!),
    enabled: !!scope,
  });
}
export function useMyTasks(extra: TaskFilters) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "my", ...k, extra],
    queryFn: () => Q.myTasks(scope!, scope!.memberId, extra),
    enabled: !!scope,
  });
}
export function useCalendar(from: string, to: string, f: Q.CalFilters) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "cal", ...k, from, to, f],
    queryFn: () => Q.calendarTasks(scope!, from, to, f),
    enabled: !!scope,
    placeholderData: keepPreviousData,
  });
}
export function useReport(f: Q.ReportFilters) {
  const { scope, k } = useScopeKey();
  return useQuery({
    queryKey: [DATA, "report", ...k, f],
    queryFn: () => Q.reportData(scope!, f),
    enabled: !!scope,
    placeholderData: keepPreviousData,
  });
}

export { useQueryClient };
export type { TaskView };
