# Product Requirements Document (PRD) & Technical Specification

## Project: VeloBoard (Real-Time Agile Kanban Platform)
**Document Version:** 1.0.0  
**Status:** Ready for Implementation  
**Target Stack:** React 19, TanStack Start / Router, TanStack Query, TailwindCSS v4, shadcn/ui, Elysia (Bun), oRPC, Drizzle ORM, PostgreSQL, Better-Auth, WebSockets.

---

## 1. Problem Statement
Fast-paced agile software engineering and product teams struggle with traditional project management tools (e.g., Jira, standard Trello setups, legacy enterprise trackers) due to:
1. **High Latency & Sluggish UI**: Heavy bundles, slow page transitions, and synchronous request-blocking interfaces disrupt rapid triage, standup reviews, and high-frequency sprint planning.
2. **Lack of True Real-Time Collaboration**: Stale board views lead to duplicate work, overwrite conflicts during planning poker/standups, and lack of visual awareness about teammates' active edits.
3. **Friction-Heavy Task Management**: Creating, moving, and prioritizing cards often requires navigating multi-step modals, cumbersome dropdowns, and rigid forms rather than intuitive drag-and-drop interactions and keyboard-first workflows.
4. **Weak Agile Flow Enforcement**: Teams easily violate Work-In-Progress (WIP) limits, lose track of bottlenecked stages, and fail to quickly visualize sprint velocity or subtask burn-down.

**Business Impact**: Lost engineering hours during agile ceremonies, context switching fatigue, out-of-sync distributed teams, and low tool adoption.

---

## 2. Solution
**VeloBoard** is a high-velocity, real-time Agile Kanban management application built on a modern TypeScript stack. It provides:
- **Instantaneous, Optimistic Drag-and-Drop**: Zero-latency reordering of cards and columns powered by fractional indexing (Lexorank algorithm) and TanStack Query optimistic cache mutations.
- **Bi-Directional Real-Time Synchronization**: Native WebSocket pub/sub channels on Elysia to stream live card movements, card content changes, column creations, and teammate presence indicators (active avatars and live viewing indicators).
- **Agile-Native Flow Control**: Configurable Column WIP Limits with visual stress indicators, Story Points / Fibonacci estimation tracking, priority matrices, subtask progress meters, and dynamic swimlanes.
- **Power-User Keyboard Navigation**: Frictionless hotkeys for instant creation, assignment, search filtering, and state transitions.
- **Seamless Monorepo Integration**: Leverages the existing Better-T-Stack foundation (`apps/web`, `apps/server`, `packages/db`, `packages/api`, `packages/auth`, `packages/ui`).

---

## 3. End-to-End User Flows

```mermaid
graph TD
    A[User Enters Workspace] --> B{Authenticated?}
    B -- No --> C[Redirect to /login with Better-Auth]
    B -- Yes --> D[Select or Create Board]
    D --> E[Establish Board WebSocket Session]
    E --> F[Display Board Canvas with Columns & Cards]
    F --> G[Perform User Action]
    G -->|Drag Card/Column| H[Optimistic UI Update + Send Lexorank Reorder]
    G -->|Create/Edit Card| I[Optimistic Update + oRPC Mutation]
    G -->|Filter/Search| J[Client-Side Instant Predicate Filter]
    H --> K[Server Persists to Postgres via Drizzle]
    I --> K
    K --> L[Broadcast Real-Time Event via WebSocket]
    L --> M[Peer Clients Reconcile State & Trigger Micro-Animations]
```

### Flow 1: Workspace & Board Initialization
1. **Happy Path**: User logs in -> selects Workspace -> selects or creates a Board (e.g., "Sprint 24 Board"). The frontend connects to the Elysia WS endpoint (`/ws/boards/:boardId`), fetches the full board state via oRPC query, and joins the presence channel.
2. **Edge Cases**:
   - Connection drops: Exponential backoff reconnection loop. Board falls back to periodic polling until WS re-establishes, then syncs latest state.
   - User deleted/removed from board: Server sends `BOARD_ACCESS_REVOKED` WS event; client cleanly unmounts board view and routes to `/dashboard` with an error toast.

### Flow 2: High-Velocity Drag-and-Drop (Inter/Intra Column)
1. **Happy Path**: User grabs a card, drags it within the same column or across to another column, and drops it.
   - Frontend immediately calculates the new Lexorank string between target neighbor cards and updates the UI optimistically.
   - Background mutation dispatched to `board.reorderCard({ cardId, targetColumnId, newPositionRank })`.
   - Server validates WIP limit; if valid, commits update and broadcasts `CARD_MOVED` payload to all connected peers.
2. **Edge Cases & Error Handling**:
   - **WIP Limit Exceeded**: If the target column strictly blocks exceeding WIP, the server rejects mutation with `WIP_LIMIT_EXCEEDED`. Client rolls back optimistic cache and displays warning toast with sound/visual cue. If soft limit configured, updates succeed with column header highlighted in amber/rose.
   - **Simultaneous Move Conflict**: Two users move the same card concurrently. Lexorank determinism and timestamped event versions ensure the later server-validated position wins without corrupted index arrays.

### Flow 3: Card Quick Triage & Deep Edit
1. **Happy Path**:
   - User presses `C` key or clicks "+ Add Card" inline in column footer -> inline input appears -> types title and presses `Enter` -> card created instantly at column top/bottom.
   - User clicks a card -> opens slide-over drawer / modal displaying Rich Description, Assignee picker, Labels, Priority, Story Points, Due Date, Checklists, Activity Log, and Comments.
   - Edits debounce and autosave via oRPC mutations. Live changes broadcast to any other peer who has the drawer open or is viewing the board.
2. **Edge Cases**:
   - Optimistic rollback on validation failure (e.g., empty title, invalid date).
   - Multiple users typing comments concurrently: comment feed streams new entries live without disrupting active drafts.

### Flow 4: Agile Filtering & Swimlanes
1. **Happy Path**: User activates filter bar (hotkey `/` or clicking chips) to filter by: Assignee (e.g. "Assigned to Me"), Priority ("Urgent", "High"), Labels, or Search query.
   - Non-matching cards fade or collapse with smooth transitions without triggering server network requests.
   - User toggles Swimlane mode: grouping board vertically by Epics, Assignees, or Priorities.

---

## 4. User Stories

### Epics & Workspaces
- **US-01**: *As a workspace admin*, I want to create and configure workspaces, so that our team can organize multiple project boards in isolated contexts.
- **US-02**: *As a workspace member*, I want to invite teammates via email with role assignment (Admin, Member, Viewer), so that our agile team can collaborate with proper access controls.

### Board & Column Management
- **US-03**: *As a product owner / scrum master*, I want to create boards with customizable workflow columns (e.g., Backlog, Ready, In Progress, In Review, Done), so that the board reflects our team's delivery process.
- **US-04**: *As a team lead*, I want to configure WIP (Work In Progress) limits per column (min/max), so that our team prevents multitasking bottlenecks.
- **US-05**: *As a user*, I want to reorder columns horizontally via drag-and-drop, so that I can easily adapt the workflow pipeline.

### Card Operations & Drag-and-Drop
- **US-06**: *As a developer*, I want to drag and drop cards seamlessly between columns and vertical positions, so that I can update my task status instantly during daily standups.
- **US-07**: *As a user*, I want card moves to update optimistically on screen within <16ms, so that the interface feels fluid and desktop-grade.
- **US-08**: *As a user*, I want to create cards inline directly inside any column using the keyboard, so that I can quickly capture backlog items without interrupting my flow.

### Task Anatomy & Agile Attributes
- **US-09**: *As a team member*, I want to assign story points (Fibonacci: 1, 2, 3, 5, 8, 13, 21) to cards, so that the board displays total estimated effort per column.
- **US-10**: *As a user*, I want to set card priority (Low, Medium, High, Urgent) with distinct visual badges, so that critical blockers are immediately recognizable.
- **US-11**: *As a user*, I want to add checklists with progress bars to cards, so that I can track subtasks and definition-of-done criteria.
- **US-12**: *As a user*, I want to attach labels/tags with custom colors, so that cards can be categorized by feature area, bug severity, or component.
- **US-13**: *As a user*, I want to assign one or multiple teammates to a card, so that task ownership is transparent.
- **US-14**: *As a user*, I want to add formatted Markdown descriptions with acceptance criteria checklists, so that technical details are clearly documented.

### Real-Time Collaboration & Presence
- **US-15**: *As a collaborator*, I want to see live avatar presence pills on the board header showing who is currently viewing the board, so that I know who is actively working with me.
- **US-16**: *As a user*, I want to see live visual badges when a teammate is currently editing a card, so that we avoid conflicting edits.
- **US-17**: *As a user*, I want other users' card moves and updates to animate onto my screen in real-time (<100ms over WS), so that our standup meetings stay synchronized without manual browser refreshes.

### Comments & Activity Audit Trail
- **US-18**: *As a user*, I want to post comments on cards with @mentions, so that I can discuss implementation details directly in context.
- **US-19**: *As a team member*, I want to view an audit log of every change (status moves, assignment changes, timestamps) on a card, so that history is accountable.

### Filtering, Search & Keyboard Shortcuts
- **US-20**: *As a user*, I want to filter the board by text query, assignee, tag, or priority with instant client-side rendering, so that I can isolate relevant work items.
- **US-21**: *As a power user*, I want global hotkeys (`c` for new card, `space` to assign to me, `/` for search focus, `esc` to close modals, `?` for cheat sheet), so that I can navigate at high speed without using the mouse.

---

## 5. Implementation Decisions

### A. Architectural Patterns & Monorepo Structure Continuity
The solution builds strictly on the existing monorepo architecture:
- **`packages/db`**: PostgreSQL schema definitions with Drizzle ORM.
- **`packages/auth`**: Better-Auth configuration with session management and workspace plugins.
- **`packages/api`**: Type-safe oRPC procedures for board CRUD, card mutations, comment streams, and permissions.
- **`apps/server`**: Elysia app serving oRPC endpoints, OpenAPI reference, and Bun WebSocket gateway for board rooms.
- **`apps/web`**: React 19 + TanStack Start / Router + TanStack Query with `@veloboard/ui` shadcn primitives.

### B. Database Schema Specification (`packages/db`)

```typescript
// Core Entities in packages/db/src/schema/kanban.ts

export const workspaces = pgTable("workspaces", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  ownerId: text("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workspaceMembers = pgTable("workspace_members", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  workspaceId: text("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["owner", "admin", "member", "viewer"] }).notNull().default("member"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const boards = pgTable("boards", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  workspaceId: text("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  isArchived: boolean("is_archived").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const columns = pgTable("columns", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  boardId: text("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  positionRank: text("position_rank").notNull(), // Lexorank string e.g. "0|hzzzzz:"
  wipLimit: integer("wip_limit").default(0), // 0 = unlimited
  color: text("color"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const cards = pgTable("cards", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  columnId: text("column_id").notNull().references(() => columns.id, { onDelete: "cascade" }),
  boardId: text("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  positionRank: text("position_rank").notNull(), // Lexorank string
  priority: text("priority", { enum: ["urgent", "high", "medium", "low"] }).notNull().default("medium"),
  storyPoints: integer("story_points"),
  dueDate: timestamp("due_date"),
  createdById: text("created_by_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const cardAssignees = pgTable("card_assignees", {
  cardId: text("card_id").notNull().references(() => cards.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.cardId, t.userId] })]);

export const labels = pgTable("labels", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  boardId: text("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  colorHex: text("color_hex").notNull(),
});

export const cardLabels = pgTable("card_labels", {
  cardId: text("card_id").notNull().references(() => cards.id, { onDelete: "cascade" }),
  labelId: text("label_id").notNull().references(() => labels.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.cardId, t.labelId] })]);

export const cardChecklists = pgTable("card_checklists", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  cardId: text("card_id").notNull().references(() => cards.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  position: integer("position").notNull().default(0),
});

export const checklistItems = pgTable("checklist_items", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  checklistId: text("checklist_id").notNull().references(() => cardChecklists.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isCompleted: boolean("is_completed").notNull().default(false),
  position: integer("position").notNull().default(0),
});

export const cardActivities = pgTable("card_activities", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  cardId: text("card_id").notNull().references(() => cards.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id),
  type: text("type", { enum: ["comment", "status_change", "assignment", "edit"] }).notNull(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

### C. Reordering & Lexorank Engine
- Instead of updating the integer index of every sibling card on every move (which causes $O(N)$ write locks and database churn), VeloBoard utilizes **Lexorank** (fractional positional strings):
  - Inserting between `"a"` and `"b"` yields `"an"`.
  - Inserting between rank $R_A$ and $R_B$ calculates midpoint in lexicographical base36 space.
  - Updates require only a single row `UPDATE cards SET column_id = $1, position_rank = $2 WHERE id = $3`.

### D. Real-Time WebSocket Architecture (`apps/server`)
- Elysia WebSocket route `/ws/board` with topic subscription per `board:${boardId}`:
  - **`CLIENT_JOIN`**: Subscribes socket to room, broadcasts user avatar to presence list.
  - **`CLIENT_HEARTBEAT`**: Keeps presence alive.
  - **`SERVER_EVENT` Types**:
    - `CARD_MOVED`: `{ cardId, sourceColumnId, targetColumnId, newRank, movedBy }`
    - `CARD_UPDATED`: `{ cardId, partialCard, updatedBy }`
    - `CARD_CREATED`: `{ card, columnId }`
    - `CARD_DELETED`: `{ cardId, columnId }`
    - `COLUMN_REORDERED`: `{ columnId, newRank }`
    - `PRESENCE_SYNC`: Array of `{ userId, name, image, activeCardId }`
- Broadcasts are triggered immediately upon successful oRPC transaction commits.

### E. Frontend Drag-and-Drop & Optimistic Query Architecture (`apps/web`)
- **Drag-and-Drop**: Built using modern `@dnd-kit/core` or custom high-performance HTML5 Drag-and-Drop / pointer sensor primitives integrated with `@veloboard/ui`.
- **Optimistic Updates in TanStack Query**:
  1. `onMutate`: Cancel outgoing board queries, snapshot previous board state, compute instant local position change in the cache.
  2. `onError`: Revert cache to snapshot and toast error message.
  3. `onSettled`: Invalidate queries to guarantee consistency.

---

## 6. Testing Decisions

### A. Testing Strategy & Seams
Testing focuses on external observable behavior, state consistency, and real-time synchronization:

1. **Unit & Logic Seams**:
   - **Lexorank Calculation Engine**: Validate ranking order correctness, edge boundaries (inserting at start, middle, end, between tightly packed ranks), and rebalance thresholds.
   - **WIP Limit Validator**: Verify column capacity assertions with various limit configs.

2. **API & Contract Seams (oRPC Procedures)**:
   - Board CRUD procedures with RBAC permissions (viewer cannot move cards; member can edit; admin can delete).
   - Reordering procedure: Ensure moving card across columns preserves data integrity and assigns valid rank.
   - Checklist completion updates recalculate card progress metrics.

3. **Real-Time Pub/Sub Seams**:
   - WebSocket connection handshake, room join authorization, and message broadcast verification between two mock client sockets.

4. **Frontend Integration & E2E Scenarios (Playwright / Vitest Testing Library)**:
   - **Scenario 1**: Drag card from "In Progress" to "Done". Assert card appears in "Done" column immediately and network payload is dispatched.
   - **Scenario 2**: Real-time collaboration sync. Two browser contexts open the same board; card moved in Window A triggers animated repositioning in Window B within 200ms.
   - **Scenario 3**: Offline / Network Failure Rollback. Disconnect network, move card, trigger server error, verify card smoothly returns to original column with an alert toast.
   - **Scenario 4**: Keyboard shortcuts. Press `c` on focused column, type title, press `Enter`, assert new card is created and focused.

---

## 7. Out of Scope (Initial Phase)
- Native mobile applications (iOS/Android) — responsive web app only in v1.
- Full Gantt chart / timeline / dependency graph view (reserved for post-v1 iteration).
- Third-party webhook automations (e.g. GitHub PR webhook to auto-move card).
- Billing / Stripe subscription tier gating (all workspaces enabled for full agile features initially).
- Custom video conferencing / voice huddle inside the board.

---

## 8. Further Notes & Technical Considerations

### Performance & Latency Targets
- Card drag-and-drop frame rate: Constant 60 FPS / 120 FPS without jank.
- Server mutation round-trip: < 50ms (p95).
- Real-time broadcast fan-out latency: < 30ms on Bun WebSocket engine.
- Initial board load time: < 300ms SSR with TanStack Start + dehydrated query cache.

### Security & Multi-Tenancy
- Strict workspace-level data isolation checked at the oRPC context layer on every procedure.
- WebSocket authorization uses Better-Auth session tokens validated on connection upgrade.
- Input sanitization on rich-text markdown descriptions to prevent XSS.

### Scalability & Extension Points
- Redis Pub/Sub adapter layer can be plugged into Elysia WebSocket engine when scaling to multi-instance server clusters.
- Extension point for Kanban analytics (Cumulative Flow Diagram, Sprint Burndown Chart, Lead Time distribution).
