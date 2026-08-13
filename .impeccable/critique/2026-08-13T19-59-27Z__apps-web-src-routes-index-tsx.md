---
target: apps/web/src/routes/index.tsx
total_score: 25
max_score: 36
na_heuristics: 9
p0_count: 0
p1_count: 2
timestamp: 2026-08-13T19-59-27Z
slug: apps-web-src-routes-index-tsx
---
### Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 4 | Real-time WebSocket pulse badge in header and live API connection indicator |
| 2 | Match System / Real World | 2 | Domain metaphor is Kanban, but copy is laden with internal dev jargon (Lexorank, better-auth, globals.css) |
| 3 | User Control and Freedom | 3 | Smooth navigation and Command+K quick switcher; lacks interactive preview board |
| 4 | Consistency and Standards | 3 | Strict design token adherence, but has an AI-cliché side-tab border (`border-l-4`) and ad-hoc badge overrides |
| 5 | Error Prevention | 3 | Graceful loading states; dead `#` footer links pose minor friction |
| 6 | Recognition Rather Than Recall | 3 | Familiar 3-column sprint board layout with standard priority pills |
| 7 | Flexibility and Efficiency | 4 | Global `Cmd+K` keyboard shortcut with dedicated mobile drawer parity |
| 8 | Aesthetic and Minimalist Design | 2 | Cluttered by internal staging artifacts (API health check in hero, DESIGN.md token credit in footer) |
| 9 | Error Recovery | n/a | Marketing landing surface; no stateful user input forms on this route |
| 10 | Help and Documentation | 1 | All documentation and resources links in footer are non-functional `#` stubs |
| **Total** | | **25/36** | **Acceptable (69.4%)** |

### Design Specificity Verdict: Category-Interchangeable / Derivative with Technical Anchors

- **LLM Assessment**: The visual architecture is heavily derived from the Miro design specification (`DESIGN.md`), including verbatim copy reuse (*"See how teams get great done with VeloBoard"*). While the Kanban preview attempts domain grounding with sprint cards and Lexorank references, the page oscillates between a consumer whiteboard clone and an internal developer staging dashboard without expressing VeloBoard's unique value: sub-16ms real-time agile execution.
- **Deterministic Scan**: The mechanical design detector found 2 warnings:
  1. `side-tab` (Line 115 in `apps/web/src/routes/index.tsx`): `border-l-4 border-l-brand-blue` on an in-progress card — a classic AI-generated dashboard cliché that violates the card token architecture. (**True Positive**)
  2. `overused-font` (Line 36 in `apps/web/src/routes/__root.tsx`): `Plus Jakarta Sans` flagged. (**False Positive / Intentional Fallback** for proprietary `Roobert PRO` display font).
- **Visual Overlays**: No browser overlay was active during this headless run; findings were verified via AST analysis and CSS inspection.

### Overall Impression
The foundation is strong—token compliance with `DESIGN.md` is high, the warm pastel palette feels distinctive compared to generic SaaS blues, and the `Cmd+K` integration is first-class. However, the surface suffers from identity confusion: it copies Miro's marketing headlines while exposing raw internal developer strings and staging diagnostics.

### What's Working
1. **Faithful Token Architecture & Color Depth**: The pastel feature cards (`card-feature-yellow`, `card-feature-coral`, `card-feature-teal`, `card-feature-rose`) paired with deep ink (`#050038`) deliver warmth and character.
2. **Keyboard-First Efficiency**: The header integrates `QuickJumpDialog` with an explicit `⌘K` badge, global shortcut listener, and mobile navigation parity.
3. **Domain-Grounded Kanban Geometry**: The `whiteboard-mockup` with macOS window controls, WIP limits (`WIP 2/3`), and story point chips immediately communicates agile project management.

### Priority Issues

- **[P1] Meta-Developer Copy & Derivative Slogans**
  - *Why it matters*: Verbatim Miro slogans and developer meta-strings (*"Crafted following DESIGN.md design system tokens."*, *"Better-Auth monorepo integration"*) damage product credibility and give an unfinished template feel.
  - *Fix*: Replace hero headline with distinct positioning copy, replace card titles with realistic sprint engineering tasks (e.g., *"Stripe subscription webhooks"*, *"Multi-region database read replicas"*), and remove the footer token credit.
  - *Suggested command*: `$impeccable clarify`

- **[P1] AI-Dashboard Side-Tab Cliché (`border-l-4`)**
  - *Why it matters*: Thick one-sided colored card borders are a prominent AI-template tell and violate clean hairline card border conventions in `DESIGN.md`.
  - *Fix*: Remove `border-l-4 border-l-brand-blue` on line 115 of `apps/web/src/routes/index.tsx`; rely on the category badge pill for status emphasis.
  - *Suggested command*: `$impeccable polish`

- **[P2] Low Contrast on WIP Limit Indicators (WCAG AA Failure)**
  - *Why it matters*: `text-steel` (`#9ca3af`) used for column WIP limits on `bg-surface` (`#f4f4f5`) has a ~2.3:1 contrast ratio, failing the 4.5:1 WCAG AA minimum.
  - *Fix*: Upgrade WIP indicator text color to `text-slate` or `text-charcoal` to ensure >4.5:1 contrast.
  - *Suggested command*: `$impeccable audit`

- **[P3] Hero CTA Ambiguity & Staging Health Check Distraction**
  - *Why it matters*: Side-by-side equal buttons (`Get started free` vs `Open workspace`) create split intent for guests. The raw TanStack API query status chip directly under CTAs signals a staging environment rather than production readiness.
  - *Fix*: Streamline hero CTAs to a clear primary conversion path with optional demo tour, and relocate API health connectivity into the header status indicator.
  - *Suggested command*: `$impeccable distill`

### Persona Red Flags
- **Jordan (First-Timer / Evaluator)**: Hesitates between duplicate CTAs. Searches footer for pricing/security documentation and finds non-functioning `#` links.
- **Alex (Power User / Scrum Master)**: Reads sprint preview and notices internal meta-jokes (*"Design Tokens & globals.css sync"*), questioning whether this is an actual product or a toy demo.
- **Sam (Accessibility Dependent)**: Fails to read low-contrast WIP limit metrics (`WIP 0/5`) in column headers under normal lighting conditions.
- **Casey (Mobile User)**: Experiences tall vertical stacking of the 3-column Kanban board on small screens without swipe affordances.

### Minor Observations
- `card-feature-teal` combines `badge-tag-yellow` class with conflicting inline `bg-brand-teal text-white` overrides.
- The `promo-banner` has an unlinked `NEW RELEASE` pill with `cursor-pointer` that does not trigger navigation.

### Questions to Consider
1. *Why should VeloBoard look like a Miro whiteboard marketing clone when its core differentiator is sub-16ms Lexorank high-velocity Kanban?*
2. *Can the hero Kanban board become an interactive sandbox where visitors can drag and drop real cards directly on the landing page?*
3. *What if real-time multiplayer presence was demonstrated with simulated live guest cursors moving across the hero board?*
