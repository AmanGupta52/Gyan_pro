# CHANGELOG: GYAN-26 update, batch 1

Scope of this batch: Render warning fix, feature flags (Part B), design tokens and shared components (start of Part A).
Parts C, D and E are **not started**. See "Not done" below.

## Verified
- Backend: `tsc` build passes, 114 tests pass (107 existing + 7 new).
- Frontend: `tsc -b` passes, 92 tests pass (28 existing + 64 new), `vite build` passes.
- Not verified: anything visual (no browser available), the Android build, a real MongoDB or Render deploy.

## Changes

### Bug fix
- `backend/src/models/Subject.ts`: removed a second `{ code: 1 }` unique index. This was the Mongoose "Duplicate schema index" warning in the Render log. The field already declares `unique: true`, so behaviour is unchanged.

### Feature flags (Part B)
- `FEATURE_DONATIONS` and `FEATURE_TEAMS`, both default `false`, validated at startup (true/false, 1/0, yes/no, on/off).
- New public `GET /api/config/features`.
- While off: `/api/donations/*`, `/api/admin/donations/*`, `/api/teams/*` and `/api/invitations/*` return 404 `FEATURE_DISABLED`. No data is deleted.
- Teams off: registering a team for a team-mode competition is rejected. Individual competitions still work (they run as a one-person team internally).
- Frontend hides the Teams and Support menu items, bottom-nav tab, dashboard tile and widget, and the "team" achievement. `/teams` and `/support` redirect to `/dashboard`.
- `/donate` redirect removed (the URL is now a 404).
- `/instructions` redirects to `/dashboard?help=1`, which opens the new Help and FAQ drawer. Competition pages now also show the organiser's `rulesText` and any wrong-answer penalty.
- Dashboard now explains Competitions versus Quizzes in one sentence each.

### Other backend
- `FRONTEND_URL`'s origin is always allowed by CORS.

### Design tokens and components (Part A, partial)
- All colour tokens from the brief are defined once in `frontend/src/index.css` (light and dark) and mapped in `tailwind.config.ts` (`bg-page`, `bg-surface`, `text-ink`, `bg-primary`, and so on). Type scale 12 to 36, radii 8/12/16, two shadow levels, flat solid surfaces.
- Inter (variable) and Noto Sans Devanagari are bundled locally via `@fontsource` (works offline in the Android app). Devanagari applies for `lang="hi"` and `lang="mr"`. Google Fonts links removed.
- Rebuilt on tokens: Button, Card, Badge, Input, Textarea, Select, Modal (dvh, bottom sheet on phones, reduced motion, 44px close), Tabs, Table, Skeleton, EmptyState, Pagination, Avatar, ProgressRing, CopyButton, Stepper, PasswordStrength, TopBar, BottomNav, AppLayout, AdminLayout.
- Accessibility fixes: password show/hide button is now keyboard reachable with a 44px target; `user-scalable=no` removed from `index.html`; admin mobile menu button has `aria-expanded` and a label.
- Dashboard hero is now a flat panel with no 3D button.
- Global classes `.glass`, `.glass-nav`, `.gradient-electric`, `.app-bg` now render flat tokenised surfaces, so unmigrated pages pick up the new look.

### WCAG changes to the specified palette
| Pair | Problem | Change |
|---|---|---|
| Accent #D97706 as text | 3.19:1 on white | Kept for fills and icons; text uses #B45309 (`text-accent-text`) |
| Danger #DC2626 as text on #FEE2E2 | 3.95:1 | Text uses #B91C1C (`text-danger-text`) |
| White text on dark primary #818CF8 | 2.98:1 | Buttons use dark ink `#0B1020` in dark mode |
| Form control borders | #E2E8F0 is only 1.2:1 | New `line-strong` token (#7B8BA3 light, #6B7A93 dark) for controls; cards keep the thin specified border |
| Dark pressed primary (not in brief) | My first pick was 4.24:1 | #C7D2FE |

Dark-mode soft backgrounds were not specified, so I chose success `#0D2F26`, warning/accent `#33270A`, danger `#3A1519` and info `#0C2D42`. `src/theme.test.ts` re-checks all pairs on every test run.

### Dependencies
- `@fontsource-variable/inter`, `@fontsource/noto-sans-devanagari`: local font files, no runtime network.

### Migrations
None. No fields or collections changed.

### New environment variables
| Name | Default | Purpose |
|---|---|---|
| `FEATURE_DONATIONS` | `false` | Show donations and support |
| `FEATURE_TEAMS` | `false` | Show teams, invitations and team competitions |

Note: set `FRONTEND_URL` on Render to your real web address.

## Files
New: `backend/src/middleware/featureFlag.ts`, `backend/src/routes/config.routes.ts`, `backend/tests/features.test.ts`, `frontend/src/hooks/useFeatures.ts`, `frontend/src/components/layout/FeatureRoute.tsx`, `frontend/src/components/layout/HelpDrawer.tsx`, `frontend/src/theme.test.ts`, `frontend/src/features.test.tsx`.
Deleted: `frontend/src/pages/InstructionsPage.tsx`.
Changed: see the zip contents (everything else under `backend/` and `frontend/`).
Changed for font sizes only: `AuthHero.tsx`, `GameLobbyPage.tsx`, `SoloResultPage.tsx` (sizes above 36px removed from the scale).

## Not done
- Part A: pages and many components still use legacy colour classes (about 2,000 uses) and about 96 fixed pixel text sizes. "No hard-coded colours outside the token files" is **not met yet**. Not yet done: tables as card lists on phones, Tooltip/Switch/Checkbox/Radio/StatCard/ProgressBar/Dropdown restyle, dashboard restructure, quiz player, certificates and QR, every page's loading/empty/error audit.
- Part B: the competitions list still shows team competitions while teams are off.
- Parts C, D, E: not started.
- Hindi and Marathi: font support only, no translated strings.
- `npm audit` reports 8 backend vulnerabilities; untouched.

## Manual test checklist (for this batch)
1. Light and dark: toggle the theme on dashboard, competitions, quizzes, profile and admin. Text is readable; buttons, inputs and tabs look consistent.
2. Widths 360px, 768px, 1280px: bottom nav shows below 768px; no sideways scroll; Modal is a bottom sheet on phones with the footer always visible.
3. Keyboard only: Tab through top bar, bottom nav, Help drawer (Esc closes, focus returns), password show/hide, modal close. A focus ring is always visible.
4. Flags off (default): no Teams or Support anywhere in menus, dashboard or bottom nav. `/teams` and `/support` go to dashboard. `/instructions` opens the Help drawer. `/api/config/features` returns both false.
5. Flags on (`FEATURE_TEAMS=true`, `FEATURE_DONATIONS=true`): items return; team competition registration works.
6. Roles: student, teacher, admin, superAdmin each open their dashboard and Studio/Admin layout.
7. Reduced motion: enable the OS setting; modal and skeletons do not animate.
8. Render: deploy, confirm the Mongoose duplicate-index warning is gone and the web app can call the API (CORS).
