# Veloboard - Project Guidelines & Agent Instructions

## Specialist Subagent Delegation Protocol

When planning, designing, implementing, or debugging features for Veloboard (including during `unsafe-implement` or `deepwork` workflows), delegate tasks to the appropriate specialized subagents:

### Available Specialists & Invocations

- **`@explorer`** (`explorer`): Survey codebase directories, package manifests (`package.json`, `nx.json`, `pnpm-workspace.yaml`), entry points, routing tables, and integration seams before planning or writing code.
- **`@librarian`** (`librarian`): Conduct exhaustive technical research on package versions, API contracts, third-party libraries, and Stage 0 tech-stack resolution.
- **`@designer`** (`designer`): Frontend & UI/UX specialist. Build responsive interfaces, establish design tokens, handle typography and layout hierarchy, and lock in design intent (Stage 1).
- **`@fixer`** (`fixer`): Mechanical problem solver. Fix TypeScript errors, Biome lint violations, and broken test assertions with surgical diffs and zero scope creep while strictly honoring `@designer`'s design intent.
- **`@oracle`** (`oracle`): Architectural auditor. Conduct spec/PRD compliance audits, verify edge cases, and run review gates.
- **`@research`** (`research`): General read-only codebase and documentation investigation.
- **`@self`** (`self`): Full-capability subagent clone for isolated multi-step tasks.

### Workflow & Guardrails

1. **Exploration First**: Use `@explorer` to map existing architecture before proposing implementation plans.
2. **Deterministic Tech Stack**: Use `@librarian` for unresolved libraries/APIs in Stage 0.
3. **Designer Handoff Guardrail**: After `@designer` crafts UI components, downstream styling/markup tweaks route through `@fixer` rather than redesigns.
4. **Integration & Green Tests**: Verify contracts in Stage 3, and drive backend/e2e tests in Stage 4 & 5 to 100% green without mock echoes.
5. **Final Review**: Offer an `@oracle` compliance check upon completion.
