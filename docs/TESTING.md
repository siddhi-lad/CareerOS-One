# Testing

## Automated (run locally, no Supabase needed)
| Command | What it proves |
|---|---|
| `npm run typecheck` | Strict TypeScript across the project |
| `npm test` | Analytics maths (funnel, rates, time-in-stage, monthly buckets), Kanban ordering, class-merge and money-format regressions |
| `npm run test:db` | Runs every migration on a real Postgres engine (PGlite) and attacks RLS as a second user: cross-user read/update/delete/insert, attaching rows to another user's records, ownership reassignment, history trigger, CHECK constraints, storage-folder isolation, cascade delete |
| `npm run build` | Production build |

## Manual checklist (needs a Supabase project)
**Auth**
- [ ] Sign up → confirmation email → link lands on `/dashboard`
- [ ] Wrong password shows "Incorrect email or password"
- [ ] Forgot password → email → `/reset-password` → new password works
- [ ] Signed-out visit to `/dashboard` redirects to `/login?next=/dashboard`, and returns there after sign-in
- [ ] Refresh keeps the session; Sign out ends it

**Isolation** (two accounts)
- [ ] Account B cannot see A's data; pasting A's `/applications/<id>` URL as B gives 404

**Applications / Opportunities**
- [ ] Add, edit, delete; search by company and role; status/source filters; every sort option
- [ ] Opportunity → Convert creates a Wishlist application once (second click reuses it)
- [ ] Deleting an application removes its documents from Storage

**Pipeline**
- [ ] Drag between columns and reorder within one; refresh keeps the order
- [ ] "Move to" menu works by keyboard
- [ ] Application History shows each stage change

**Calendar** — add / edit / delete events in month, week and agenda; reminders tick and delete; times match your timezone.

**Analytics / Dashboard** — empty account shows empty states; with data the numbers match the Applications list.

**Documents** — upload a PDF in Settings and on an application; download; delete; a file over 10 MB or `.exe` is rejected.

**Responsive** — 390px, 768px, 1280px: no horizontal page scroll; mobile menu opens; Kanban scrolls sideways inside its own area.
