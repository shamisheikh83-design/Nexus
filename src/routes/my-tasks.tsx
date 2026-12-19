import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Plus } from "@/lib/icons";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useActions } from "@/components/app/actions";
import { EmptyState, FlagBadge } from "@/components/app/bits";
import { PageBody, PageHeader } from "@/components/app/Page";
import { QuickAddRow } from "@/components/app/QuickAdd";
import { StatusMenu } from "@/components/app/TaskTable";
import { fmtDate } from "@/lib/dates";
import { useMyTasks } from "@/lib/hooks";
import { MY_GROUPS, type MyGroupKey } from "@/lib/queries";
import { useSession } from "@/lib/session";
import { canCreateTasks, type TaskView } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/my-tasks")({
  head: () => ({ meta: [{ title: "My Tasks — Nexus" }] }),
  component: MyTasks,
});

function Row({ t }: { t: TaskView }) {
  const act = useActions();
  const [note, setNote] = useState("");
  return (
    <li className="space-y-2 px-3.5 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Link
          to="/tasks/$code"
          params={{ code: t.task_code }}
          className="min-h-11 min-w-0 flex-1 basis-60 max-md:flex max-md:flex-col max-md:justify-center"
        >
          <span className="meta font-medium">
            {t.task_code} · {t.category_name}
          </span>
          <span
            className={cn(
              "block text-[14px] font-medium leading-snug",
              t.state === "Closed" && "text-muted-foreground",
            )}
          >
            {t.title}
          </span>
        </Link>
        <span className="text-[13px] text-slate tnum">
          {t.due_date ? fmtDate(t.due_date) : "No due date"}
        </span>
        <FlagBadge flag={t.flag} />
        <StatusMenu task={t} />
        {t.state === "Open" && (
          <Button
            size="sm"
            variant="outline"
            className="max-md:min-h-11"
            onClick={() => void act.complete(t)}
          >
            Done
          </Button>
        )}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (note.trim() && (await act.addProgress(t, note))) setNote("");
        }}
      >
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label={`Add update to ${t.task_code}`}
          placeholder={t.latest_update ? `Last: ${t.latest_update}` : "Add update — press Enter"}
          className="h-8 text-[13px] max-md:min-h-11"
        />
      </form>
    </li>
  );
}

function MyTasks() {
  const { member, scope } = useSession();
  const q = useMyTasks({});
  const act = useActions();
  const [closed, setClosed] = useState<Record<string, boolean>>({ completed: true });
  const canCreate = canCreateTasks(scope);
  const data = q.data;
  const total = data ? Object.values(data).reduce((a, g) => a + g.length, 0) : 0;
  if (!member)
    return (
      <>
        <PageHeader title="My Tasks" />
        <PageBody>
          <div className="card-surface">
            <EmptyState text="Your login isn't linked to a team member yet. Ask an admin to link it in Settings." />
          </div>
        </PageBody>
      </>
    );
  return (
    <>
      <PageHeader title="My Tasks" />
      <PageBody>
        {canCreate && <QuickAddRow />}
        {q.isLoading ? (
          <Skeleton className="h-48 w-full rounded-[10px]" />
        ) : total === 0 ? (
          <div className="card-surface">
            <EmptyState
              text="Nothing assigned to you right now."
              action={
                canCreate ? (
                  <Button onClick={() => act.newTask()}>
                    <Plus />
                    New Task
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          MY_GROUPS.map((g) => {
            const rows = data?.[g.key as MyGroupKey] ?? [];
            if (!rows.length && g.key !== "overdue") return null;
            const collapsed = closed[g.key];
            return (
              <section key={g.key} className="card-surface overflow-hidden">
                <button
                  type="button"
                  aria-expanded={!collapsed}
                  onClick={() => setClosed((c) => ({ ...c, [g.key]: !c[g.key] }))}
                  className="flex min-h-11 w-full items-center gap-2 px-3.5 py-2.5 text-left hover:bg-light-grey/60"
                >
                  <ChevronDown
                    className={cn(
                      "size-4 text-slate transition-transform",
                      collapsed && "-rotate-90",
                    )}
                  />
                  <h2 className="section-title">{g.label}</h2>
                  <span
                    className={cn(
                      "rounded-md px-1.5 text-xs font-medium tnum",
                      g.key === "overdue" && rows.length
                        ? "bg-st-red/10 text-st-red"
                        : "bg-light-grey text-slate",
                    )}
                  >
                    {rows.length}
                  </span>
                </button>
                {!collapsed &&
                  (rows.length ? (
                    <ul className="divide-y border-t">
                      {rows.map((t) => (
                        <Row key={t.id} t={t} />
                      ))}
                    </ul>
                  ) : (
                    <p className="border-t px-3.5 py-4 text-[13px] text-muted-foreground">
                      No overdue tasks.
                    </p>
                  ))}
              </section>
            );
          })
        )}
      </PageBody>
    </>
  );
}
