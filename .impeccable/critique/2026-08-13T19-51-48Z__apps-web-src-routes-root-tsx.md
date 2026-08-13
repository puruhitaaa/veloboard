---
target: apps/web/src/routes/__root.tsx
total_score: 17
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
timestamp: 2026-08-13T19-51-48Z
slug: apps-web-src-routes-root-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|:-----:|-----------|
| 1 | Visibility of System Status | 1 | No live SSE/WebSocket sync indicator, board context, or breadcrumb in global shell |
| 2 | Match System / Real World | 2 | Top navigation lacks agile domain constructs (sprints, boards, workspaces) |
| 3 | User Control and Freedom | 2 | No quick switch for recent boards, no escape to last active view |
| 4 | Consistency and Standards | 2 | Violates `DESIGN.md` pill button rules; outline buttons and unstyled user trigger |
| 5 | Error Prevention | 2 | Immediate sign-out on click without confirmation or active board state protection |
| 6 | Recognition Rather Than Recall | 2 | No recent board history, search bar, or quick switcher |
| 7 | Flexibility and Efficiency | 1 | Zero keyboard accelerators (`Cmd+K`, `/`), no power user affordances |
| 8 | Aesthetic and Minimalist Design | 3 | Clean and uncluttered, but sterile rather than intentional brand minimalism |
| 9 | Error Recovery | 2 | Global Toaster present, but missing root error boundary and offline recovery banners |
| 10 | Help and Documentation | 0 | No help menu, feedback link, keyboard cheat sheet, or onboarding cues |
| **Total** | | **17/40** | **Poor (42.5%)** |

---

## Design Specificity Verdict

**Verdict: Category-Interchangeable / Generic Starter Scaffold**

**LLM Assessment**:
The global app shell in [`__root.tsx`](file:///D:/coding/OWN-PROJECTS/veloboard/apps/web/src/routes/__root.tsx) and [`header.tsx`](file:///D:/coding/OWN-PROJECTS/veloboard/apps/web/src/components/header.tsx) defaults to a generic boilerplate SaaS layout rather than a purpose-built real-time collaborative agile platform. 
- The navigation treats all child views as centered document pages (`max-w-7xl`), conflicting with horizontal kanban board spatial requirements.
- The top bar only presents two static text links (`Home`, `Dashboard`) and lacks real-time collaboration cues (sync pulse, active member avatars, workspace switcher, command palette).
- While the design tokens in `DESIGN.md` specify a bold Miro-inspired visual language (canary yellow accents, black pill buttons, tight display typography), the implementation falls back to generic outline buttons and unstyled dropdown triggers.

**Deterministic Scan**:
- Total files scanned: 3 (`apps/web/src/routes/__root.tsx`, `apps/web/src/components/header.tsx`, `apps/web/src/components/user-menu.tsx`)
- Findings: 1 warning
  - `overused-font` at [`__root.tsx:36`](file:///D:/coding/OWN-PROJECTS/veloboard/apps/web/src/routes/__root.tsx#L36): `Google Fonts: plus jakarta sans` flagged as an overused typeface that reduces distinctiveness.
  - False Positives: 0.

**Visual Overlays & Browser State**:
- Dev server verified at `http://localhost:3001`.
- Live rendering verified across viewport states. Top bar renders sticky 64px bar with `VB` logo, navigation links, and unauthenticated/authenticated user-menu states.

---

## Overall Impression

VeloBoard's root layout is structurally clean and modern, but currently feels like an unskinned starter scaffold rather than an agile kanban command center. The foundation is solid, but it needs responsive containment, brand-signature pill aesthetics, accessible semantics, and real-time workspace affordances to truly feel production-grade.

---

## What's Working

1. **Clean Root Architecture & Provider Setup**: [`__root.tsx`](file:///D:/coding/OWN-PROJECTS/veloboard/apps/web/src/routes/__root.tsx) utilizes TanStack Router's `createRootRouteWithContext` with clean integration of TanStack Query, Sonner Toaster, and DevTools without wrapper bloat.
2. **Standardized Token Architecture**: `globals.css` and `DESIGN.md` establish a consistent palette (`brand-yellow`, `brand-blue`, `ink`, `canvas`, `hairline`) and radius scale ready for systematic use.
3. **Restrained Layout Envelope**: Header maintains a clean 64px (`h-16`) sticky boundary with subtle hairline separation.

---

## Priority Issues

### [P1] Missing Responsive Navigation & Mobile Drawer
- **Why it matters**: On viewports <768px, horizontal nav links and user menu collide without collapsing into a mobile drawer or hamburger menu.
- **Fix**: Implement a mobile navigation drawer / sheet trigger while preserving pill tabs for desktop viewports.
- **Suggested command**: `$impeccable layout`

### [P1] Accessibility Gap: Missing Skip Link & Incomplete Menu Semantics
- **Why it matters**: Keyboard users have no "Skip to main content" link, and `session.user.email` in [`user-menu.tsx`](file:///D:/coding/OWN-PROJECTS/veloboard/apps/web/src/components/user-menu.tsx) is rendered as a clickable menu item with no action.
- **Fix**: Add a top-level skip link in `RootDocument`, target `id="main-content"` on the outlet container, and change email to a non-interactive label header.
- **Suggested command**: `$impeccable harden`

### [P2] Inconsistent Design Language & Unstyled User Trigger
- **Why it matters**: The header uses generic rectangular outline buttons instead of the brand's signature rounded-full pill buttons specified in `DESIGN.md`. The user menu trigger lacks an avatar or initials badge.
- **Fix**: Switch sign-in to the signature black-pill CTA (`rounded-full`), and upgrade the user menu trigger to an avatar pill.
- **Suggested command**: `$impeccable polish`

### [P2] Container Constriction on Kanban Board Canvas
- **Why it matters**: Header wraps navigation in `max-w-7xl mx-auto px-6` (1280px), creating an awkward alignment mismatch when full-width board routes are open.
- **Fix**: Make header width responsive or fluid (`w-full px-6`) so it aligns seamlessly with wide board views.
- **Suggested command**: `$impeccable adapt`

### [P3] Absence of Real-Time Collaborative Signals & Global Search
- **Why it matters**: VeloBoard promises real-time agility, yet the shell lacks any sync status indicator or `Cmd+K` quick switcher.
- **Fix**: Add a live sync indicator dot and a quick command palette trigger to the top navigation.
- **Suggested command**: `$impeccable delight`

---

## Persona Red Flags

- **Alex (The Agile Power User)**: No keyboard shortcuts (`Cmd+K` or `/`) to jump between boards or search tickets. Switching boards requires returning to `/dashboard` manually every time.
- **Jordan (The First-Timer)**: Sign In CTA lacks visual contrast (quiet outline button). No onboarding or sample board link visible from the app shell.
- **Sam (Accessibility-Dependent User)**: No skip-navigation link. Screen reader announces non-interactive user email as an actionable button in the user menu dropdown.

---

## Minor Observations

- **Font Loading Mismatch**: [`__root.tsx`](file:///D:/coding/OWN-PROJECTS/veloboard/apps/web/src/routes/__root.tsx) imports `Plus Jakarta Sans` via Google Fonts while `DESIGN.md` specifies `Roobert PRO`.
- **DevTools in Production**: DevTools in `__root.tsx` should be wrapped in `import.meta.env.DEV` conditions to guarantee zero production bundle footprint.

---

## Questions to Consider

- What if the top bar featured a subtle live sync pulse and active team collaborator avatars during board sessions?
- Could a persistent `Cmd+K` Command Palette transform the shell into a high-speed command center for power users?
- How might the header dynamically adapt between marketing pages (centered 1280px) and kanban boards (full-bleed fluid)?
