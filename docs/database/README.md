# Database

The app currently runs on a **local data layer** (`src/lib/store.ts`) that stores everything in the
browser's `localStorage`. It already implements every rule in the brief: task-code generation, flags,
ageing, status transitions, append-only history, role scoping and the import. It is single-browser
only: nothing is shared between people or devices until the Supabase schema below is applied and the
data layer is switched over.

`schema.sql` is the matching Postgres schema for Supabase: tables, constraints, triggers, `tasks_v`
view, RLS policies, seed data and the `dashboard_data` RPC. It was loaded and exercised against a real
Postgres 16 (task codes, closing/reopening, activity log entries, append-only history, role scoping).

## What still needs doing

1. **Apply the schema through Lovable.** `AGENTS.md` says Lovable owns the database, so do not drop
   this file into `supabase/migrations/` by hand. Ask Lovable to apply `docs/database/schema.sql`.
2. **Link logins.** The seeded admins (Ehtisham, Sir Munir) have no `user_id` until an email address is
   set on their `team_members` row and `select public.link_my_account()` runs after their first sign-in.
3. **Swap the data layer.** The UI only talks to functions in `src/lib/store.ts`, `queries.ts` and
   `importer.ts`. Replace their bodies with Supabase calls (the hooks in `src/lib/hooks.ts` are already
   async and keyed by filters), and replace the profile picker in `components/app/Shell.tsx` with
   email and password sign-in.
4. **Remaining aggregates.** `dashboard_data` is provided; the report aggregates are plain `group by`
   queries over `tasks_v` (see the bottom of `queries.ts` for the exact shapes).
