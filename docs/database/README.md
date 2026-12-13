# Database

The app has two data layers behind one interface (`src/lib/backend.ts`):

| Layer | When it is used |
| --- | --- |
| **Supabase** (`backend-supabase.ts`) | Automatically, as soon as the `tasks` table exists in the connected project. Email + password sign-in. |
| **Local** (`backend-local.ts`) | Until then, or if `localStorage["ops.backend"] = "local"`. Data lives in one browser only, with a profile picker instead of a login. |

The app checks once at start-up, so there is nothing to configure: apply the schema and reload.

## Turning on the database

1. **Ask Lovable to apply `docs/database/schema.sql`** (this project's `AGENTS.md` says Lovable owns the
   database, so it is not placed in `supabase/migrations/` by hand). Paste this to Lovable:

   > Apply the SQL in `docs/database/schema.sql` from the GitHub repo to this project's database as a
   > migration. It creates the tables, triggers, the `tasks_v` view, RLS policies, RPC functions and seed
   > data (priorities, statuses, 7 categories, one company, two admin profiles). Enable email + password
   > sign-in. Then regenerate the Supabase types.

2. **First sign-in.** Open the app, choose "Create an account", and sign in. While no admin is linked yet,
   the app offers "Claim this profile": pick **Ehtisham** or **Sir Munir**. That runs
   `claim_admin('EHT' | 'SM')`, which works only once. After that, admins add everyone else in
   Settings > Team Members.
3. **Adding people.** Put the person's email on their team member row. When they create an account with
   that email, `link_my_account()` links it automatically. A member without an email can still be assigned tasks.
4. **Existing local data.** Local-mode data is not copied to the database. Use Settings > Data Import with
   your Excel workbook to load history into Supabase.

## What was verified

`schema.sql` was loaded into a real Postgres 16, served by PostgREST (the API layer Supabase uses), and the
Supabase backend was run against it with `src/lib/backend-supabase.int.test.ts`: task codes, double-submit
safety, status rules, history, role scoping (admin / user), settings guards, lookups with audit log, and
an all-or-nothing Excel import that adds nothing when repeated.

```bash
PGRST_URL=http://localhost:3100 PGRST_JWT_SECRET=<jwt secret> npx vitest run backend-supabase.int
```

**Not verified against Supabase itself:** the email/password screens and `link_my_account()` (they depend on
Supabase Auth), and the browser UI in database mode. Check those first after switching on.

## Known trade-offs

- Task lists are filtered, sorted and paged **on the server** (`tasks_v`). The dashboard, calendar,
  My Tasks and reports load the visible tasks and aggregate in the browser, with shared tested code.
  Fine for thousands of tasks; if it ever gets slow, move them to RPCs (`dashboard_data` is already provided).
- "Allow due date before raised date" (admin override) only applies to imported tasks in database mode.
