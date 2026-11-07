# Stitch → Next.js migration map

Source: `stitch_careeros_application_tracker.zip` (7 screens + `executive_editorial/DESIGN.md`, each screen = `code.html` + `screen.png`).
The ZIP contained **no assets beyond HTML and PNG screenshots**: no fonts, icons or images (the logo and one analytics photo were remote URLs).
Every nav link in the source was `href="#"`, so page-to-page navigation had to be designed from the nav labels.

## 1. Screen → route

| Stitch screen | Route | Notes |
|---|---|---|
| `careeros_executive_dashboard` | `/dashboard` | Stats, activity chart, stage bars, upcoming, reminders, recent applications |
| `careeros_opportunity_inbox_url_parser` | `/opportunities` | Saved roles, search/filter, add/edit/delete, **convert to application** |
| `careeros_applications_kanban_board` (Ledger view) | `/applications` | Searchable, filterable, sortable table |
| same screen, "Spotlight Dossier" panel | `/applications/[id]` | Details, history timeline, notes, events, reminders, documents |
| same screen (Kanban view) | `/pipeline` | Drag-and-drop board, persisted |
| `careeros_custom_recruitment_pipelines` | `/pipeline/stages` | Stage sequencer, now driven by real counts / time-in-stage |
| `careeros_calendar_reminders` | `/calendar` | Month / week / agenda + reminders |
| `careeros_executive_analytics_conversion_intelligence` | `/analytics` | Real rates, funnel, monthly chart, by-source |
| `careeros_profile_executive_settings` | `/settings` | Profile, preferences, documents (resume), account |
| *(none in Stitch)* | `/login`, `/signup`, `/forgot-password`, `/reset-password` | Built from the same tokens; outside the app shell |

The Stitch "Kanban View / Ledger View" switch is preserved as a real **Board | List** link toggle between `/pipeline` and `/applications`.

## 2. Design system (kept 1:1)

Palette, type scale, spacing tokens and the three font families (Bodoni Moda, Plus Jakarta Sans, JetBrains Mono) are ported unchanged from the Stitch Tailwind config into `src/app/globals.css`.
Fonts are self-hosted via `@fontsource-variable/*` (same families and axes; no request to Google Fonts).
Component sizing follows `DESIGN.md`: 38px controls, 4px control radius, 8px cards, hairline `#E8E6DF` borders, 1.5px focus ring.

## 3. Requested changes

### Career AI assistant — removed everywhere
- "Career Assistant" nav item
- "AI Executive Schedulability Engine" card (calendar) and "AI draft template" label
- "AI Interview Post-Mortem" card and "Algorithmic Conversion Bottleneck" insight (analytics)
- "Anthropic / OpenAI API" integration and "Re-generate Persona Embeddings" (settings)
- "AI Telemetry Active", "Parse & Extract Mandate", "Parsed by Claude 3.5 Haiku", "Match Alpha" scores and "Semantic Vector Alignment" (opportunity inbox)

A source search for assistant/AI strings returns nothing.

### Minimalist, lighter on the eyes
Typefaces and colours are unchanged. Weight was reduced by:
- Removing the solid black "Confirmed offers" card, the black active-nav pill and heavy shadows/blur on the header; borders are hairlines, cards are flat white.
- Removing decorative telemetry copy (mono eyebrows, breadcrumbs like "Q3 OPERATIONS TERMINAL", "SYNC PULSE: LIVE", timestamps) and invented jargon in titles.
- One heading block per page, one line of description, fewer simultaneous panels per screen.
- Black is reserved for the single primary action per view.

### Inconsistencies found and removed
| Found in the Stitch source | Fix |
|---|---|
| Active nav item styled differently on each page (black pill on Inbox, shadow on Calendar, semibold on Kanban, none on Settings), set by per-page inline scripts | One `NavList`, one active style, driven by the route |
| "Dashboard" label pushed to the far right on 6 of 7 pages (`justify-between` without a wrapper) | Same markup for every item |
| Logo + wordmark rendered twice (sidebar and header) | Once, in the sidebar |
| Dashboard H1 used `display-xl`; others `headline-lg`; page-header layouts differed (Calendar title wrapped into a narrow column) | Single `PageHeader` on every route |
| Each page repeated its own shell markup | One authenticated layout; sidebar/header never re-mount between pages |
| `rounded-full` token was 0.75rem in the config but pills/avatars are circles per DESIGN.md | True circles/pills |
| Italic secondary heading line on only 5 of 7 pages | Dropped for consistency |
| Fake "Network Active / SECURE" status and "Dual Workspace" switcher | Removed (replaced by the signed-in user block) |
| Every link `#`, theme toggle with no dark design | Real routes; toggle removed |

Route changes use a shared `loading.tsx` skeleton with the same frame as every page, so there is no layout jump.

## 4. Deviations from the spec / Stitch (please review)
- **Logo:** the Stitch monogram is a remote image not in the ZIP. A text monogram stands in (`components/layout/brand.tsx`); swap in your asset there.
- **Icons:** Lucide (required by the spec) replaces Material Symbols.
- **shadcn/ui:** the CLI registry was unreachable from the build sandbox, so the components were written by hand in the shadcn style (Radix + cva + `cn`) under `components/ui`. Running `npx shadcn@latest add …` later is compatible.
- **Recruitment Pipelines editor:** custom stage authoring, interview panels, milestone checklists and preset libraries are not carried over. The spec fixes the stages to six validated statuses, so there is nothing to back them. `/pipeline/stages` keeps the stage-card layout with real data.
- **Not carried over (no backing data in the spec):** compensation benchmarks and negotiation panels, ATS/Greenhouse/Lever webhooks, Google/Apple calendar sync, Slack dispatch, 2FA hardware keys, device sessions, "stealth cloaking", CSV/JSON export.
- **All hard-coded figures were removed.** Every number shown is computed from the signed-in user's rows; analytics rates stay hidden until 5 submitted applications exist.
