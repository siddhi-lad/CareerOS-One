# CareerOS One

Job-search tracker: opportunities, applications, a Kanban pipeline, calendar & reminders, analytics and document storage.
**Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui-style components (Radix) · Supabase (Postgres, Auth, Storage) · Recharts · React Hook Form + Zod · Lucide.**

See `docs/MIGRATION_MAP.md` for how the Stitch design was mapped, and `docs/TESTING.md` for the test plan.

## Run locally
```bash
npm install
cp .env.example .env.local      # fill in the two values below
npm run dev                     # http://localhost:3000
```
Without credentials the app shows a **"Connect Supabase"** page. Nothing is mocked.

## Supabase setup
1. Create a project at supabase.com.
2. Apply the schema — either paste each file of `supabase/migrations/` into the SQL editor **in filename order**, or use the CLI: `supabase link --project-ref <ref> && supabase db push`.
   This creates the tables, indexes, history trigger, RLS policies and the private `documents` bucket with its storage policies.
3. **Project Settings → API**: copy the Project URL and the **publishable (anon) key** into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   ```
   The service-role key is never used and must never be added to client code.
4. **Authentication → URL Configuration**: set *Site URL* to your app URL and add these *Redirect URLs*:
   `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`.
5. **Authentication → Providers → Email**: keep "Confirm email" on for production. For quick local testing you may turn it off.
6. Optional: set `NEXT_PUBLIC_SITE_URL` if you want email links to use a fixed origin instead of the request host.

## Deploy to Vercel
1. Push this repo to GitHub and import it in Vercel (framework preset: Next.js — no config needed).
2. Add the two environment variables above (Production and Preview).
3. Deploy, then add the Vercel URL to Supabase's Site URL / Redirect URLs (step 4 above).

## Architecture
```
src/app/(auth)      login, signup, forgot/reset password — no app shell
src/app/(main)      authenticated shell + dashboard, opportunities, applications, pipeline, calendar, analytics, settings
src/app/actions     Server Actions (validate with Zod → service → revalidate)
src/services        server-only data access (one file per module)
src/lib             supabase clients, proxy (session + route protection), validations, analytics maths, utils
src/components      layout, ui (shadcn-style), and one folder per module
supabase/           migrations (schema, RLS, storage) + RLS test
src/proxy.ts        refreshes the session and redirects signed-out users (Next 16's replacement for middleware.ts)
```
- Server Components by default; client components only for forms, dialogs, Kanban, calendar and charts.
- Every mutation re-validates on the server and re-checks the session; **RLS is the second, independent line of defence**.
- File uploads go browser → Storage directly (path `{user_id}/…`, enforced by Storage RLS), then metadata is saved by a Server Action.
- Application history is written by a database trigger, so it is complete regardless of which client changes a status.

## Status
**Implemented and verified automatically:** schema + RLS (26 database checks), analytics maths, route protection, form validation, Kanban drag-and-drop mechanics with optimistic update and rollback, responsive layout (no horizontal overflow at 390/768/1024px), production build.

**Implemented but not yet run against a live Supabase project** (no credentials were available): sign-up/sign-in/reset emails, every database query, Storage upload/download, signed URLs. Work through `docs/TESTING.md` once connected.

**Known limitations**
- Weekly-summary preference is stored but no email is sent.
- Account deletion is not offered (it needs a privileged server key; none is used on purpose).
- Calendar week view is a seven-column list, not an hour grid; day buckets use the browser's timezone, other times use the profile timezone (auto-set on first visit).
- The header search covers applications only.
- Stitch's logo asset was not in the ZIP (text monogram stand-in).
- Features listed under "Not carried over" in `docs/MIGRATION_MAP.md`.
