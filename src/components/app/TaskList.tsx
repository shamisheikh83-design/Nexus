import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { filtersToSearch, searchToFilters, type ListSearch } from "@/lib/filters";
import { useTasks } from "@/lib/hooks";
import { usePrefs, useSession } from "@/lib/session";
import type { SortKey, TaskFilters } from "@/lib/types";
import { useActions } from "./actions";
import { FilterBar } from "./FilterBar";
import { QuickAddRow } from "./QuickAdd";
import { Pager, TaskTable } from "./TaskTable";

export function TaskListView({
  search,
  onSearch,
  categoryId,
  extraAbove,
}: {
  search: ListSearch;
  onSearch: (s: ListSearch) => void;
  categoryId?: string;
  extraAbove?: React.ReactNode;
}) {
  const [prefs, setPrefs] = usePrefs();
  const { scope } = useSession();
  const act = useActions();
  const filters: TaskFilters = {
    ...searchToFilters(search),
    ...(categoryId ? { categoryId } : {}),
  };
  const sort = ((search.sort as SortKey) ?? "default") as SortKey;
  const dir = (search.dir === "desc" ? "desc" : "asc") as "asc" | "desc";
  const page = search.page ?? 1;
  const q = useTasks(filters, sort, dir, page);
  const canCreate = scope?.role !== "user";

  const push = (s: ListSearch) => onSearch(categoryId ? { ...s, cat: undefined } : s);
  const change = (patch: Partial<TaskFilters>) =>
    push({ ...filtersToSearch({ ...filters, ...patch }), sort: search.sort, dir: search.dir });
  const onSort = (k: SortKey) =>
    push({
      ...search,
      sort: k,
      dir: sort === k && dir === "asc" ? "desc" : "asc",
      page: undefined,
    });
  const hasFilters = Object.entries(filtersToSearch(filters)).some(
    ([k]) => k !== "state" && !(categoryId && k === "cat"),
  );

  return (
    <div className="space-y-3">
      {canCreate && <QuickAddRow categoryId={categoryId} />}
      {extraAbove}
      <FilterBar
        f={filters}
        onChange={change}
        prefs={prefs}
        onPrefs={setPrefs}
        opts={{ hideCategory: !!categoryId }}
      />
      <TaskTable
        rows={q.data?.rows}
        loading={q.isLoading}
        sort={sort}
        dir={dir}
        onSort={onSort}
        prefs={prefs}
        emptyText={
          hasFilters
            ? "No tasks match these filters."
            : filters.state === "closed"
              ? "No closed tasks yet."
              : filters.state === "all"
                ? "No tasks yet."
                : "No open tasks."
        }
        emptyAction={
          hasFilters ? (
            <Button variant="outline" onClick={() => push({ state: filters.state })}>
              Clear filters
            </Button>
          ) : canCreate ? (
            <Button
              onClick={() =>
                act.newTask(categoryId ? { categoryId, lockCategory: true } : undefined)
              }
            >
              <Plus />
              New Task
            </Button>
          ) : undefined
        }
      />
      <Pager
        page={q.data?.page ?? page}
        pageSize={q.data?.pageSize ?? 50}
        total={q.data?.total ?? 0}
        onPage={(p) => push({ ...search, page: p })}
      />
    </div>
  );
}
