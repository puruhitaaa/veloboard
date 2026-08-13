import { relations } from "drizzle-orm";
import {
	boolean,
	integer,
	jsonb,
	pgTable,
	primaryKey,
	text,
	timestamp,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

const createId = () => crypto.randomUUID();

export const workspaces = pgTable("workspaces", {
	createdAt: timestamp("created_at").defaultNow().notNull(),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	name: text("name").notNull(),
	ownerId: text("owner_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	slug: text("slug").notNull().unique(),
	updatedAt: timestamp("updated_at")
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
});

export const workspaceMembers = pgTable("workspace_members", {
	createdAt: timestamp("created_at").defaultNow().notNull(),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	role: text("role", { enum: ["owner", "admin", "member", "viewer"] })
		.notNull()
		.default("member"),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	workspaceId: text("workspace_id")
		.notNull()
		.references(() => workspaces.id, { onDelete: "cascade" }),
});

export const boards = pgTable("boards", {
	createdAt: timestamp("created_at").defaultNow().notNull(),
	description: text("description"),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	isArchived: boolean("is_archived").notNull().default(false),
	title: text("title").notNull(),
	updatedAt: timestamp("updated_at")
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
	workspaceId: text("workspace_id")
		.notNull()
		.references(() => workspaces.id, { onDelete: "cascade" }),
});

export const columns = pgTable("columns", {
	boardId: text("board_id")
		.notNull()
		.references(() => boards.id, { onDelete: "cascade" }),
	color: text("color"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	positionRank: text("position_rank").notNull(), // Lexorank string e.g. "0|hzzzzz:"
	title: text("title").notNull(),
	updatedAt: timestamp("updated_at")
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
	wipLimit: integer("wip_limit").default(0), // 0 = unlimited
});

export const cards = pgTable("cards", {
	boardId: text("board_id")
		.notNull()
		.references(() => boards.id, { onDelete: "cascade" }),
	columnId: text("column_id")
		.notNull()
		.references(() => columns.id, { onDelete: "cascade" }),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	createdById: text("created_by_id").references(() => user.id, {
		onDelete: "set null",
	}),
	description: text("description"),
	dueDate: timestamp("due_date"),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	positionRank: text("position_rank").notNull(), // Lexorank string
	priority: text("priority", { enum: ["urgent", "high", "medium", "low"] })
		.notNull()
		.default("medium"),
	storyPoints: integer("story_points"),
	title: text("title").notNull(),
	updatedAt: timestamp("updated_at")
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
});

export const cardAssignees = pgTable(
	"card_assignees",
	{
		cardId: text("card_id")
			.notNull()
			.references(() => cards.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
	},
	(t) => [primaryKey({ columns: [t.cardId, t.userId] })]
);

export const labels = pgTable("labels", {
	boardId: text("board_id")
		.notNull()
		.references(() => boards.id, { onDelete: "cascade" }),
	colorHex: text("color_hex").notNull(),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	name: text("name").notNull(),
});

export const cardLabels = pgTable(
	"card_labels",
	{
		cardId: text("card_id")
			.notNull()
			.references(() => cards.id, { onDelete: "cascade" }),
		labelId: text("label_id")
			.notNull()
			.references(() => labels.id, { onDelete: "cascade" }),
	},
	(t) => [primaryKey({ columns: [t.cardId, t.labelId] })]
);

export const cardChecklists = pgTable("card_checklists", {
	cardId: text("card_id")
		.notNull()
		.references(() => cards.id, { onDelete: "cascade" }),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	position: integer("position").notNull().default(0),
	title: text("title").notNull(),
});

export const checklistItems = pgTable("checklist_items", {
	checklistId: text("checklist_id")
		.notNull()
		.references(() => cardChecklists.id, { onDelete: "cascade" }),
	content: text("content").notNull(),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	isCompleted: boolean("is_completed").notNull().default(false),
	position: integer("position").notNull().default(0),
});

export const cardActivities = pgTable("card_activities", {
	cardId: text("card_id")
		.notNull()
		.references(() => cards.id, { onDelete: "cascade" }),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	data: jsonb("data").$type<Record<string, unknown>>().notNull(),
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	type: text("type", {
		enum: ["comment", "status_change", "assignment", "edit"],
	}).notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

// Relations
export const workspaceRelations = relations(workspaces, ({ one, many }) => ({
	boards: many(boards),
	members: many(workspaceMembers),
	owner: one(user, {
		fields: [workspaces.ownerId],
		references: [user.id],
	}),
}));

export const workspaceMemberRelations = relations(
	workspaceMembers,
	({ one }) => ({
		user: one(user, {
			fields: [workspaceMembers.userId],
			references: [user.id],
		}),
		workspace: one(workspaces, {
			fields: [workspaceMembers.workspaceId],
			references: [workspaces.id],
		}),
	})
);

export const boardRelations = relations(boards, ({ one, many }) => ({
	cards: many(cards),
	columns: many(columns),
	labels: many(labels),
	workspace: one(workspaces, {
		fields: [boards.workspaceId],
		references: [workspaces.id],
	}),
}));

export const columnRelations = relations(columns, ({ one, many }) => ({
	board: one(boards, {
		fields: [columns.boardId],
		references: [boards.id],
	}),
	cards: many(cards),
}));

export const cardRelations = relations(cards, ({ one, many }) => ({
	activities: many(cardActivities),
	assignees: many(cardAssignees),
	board: one(boards, {
		fields: [cards.boardId],
		references: [boards.id],
	}),
	checklists: many(cardChecklists),
	column: one(columns, {
		fields: [cards.columnId],
		references: [columns.id],
	}),
	createdBy: one(user, {
		fields: [cards.createdById],
		references: [user.id],
	}),
	labels: many(cardLabels),
}));

export const cardAssigneeRelations = relations(cardAssignees, ({ one }) => ({
	card: one(cards, {
		fields: [cardAssignees.cardId],
		references: [cards.id],
	}),
	user: one(user, {
		fields: [cardAssignees.userId],
		references: [user.id],
	}),
}));

export const labelRelations = relations(labels, ({ one, many }) => ({
	board: one(boards, {
		fields: [labels.boardId],
		references: [boards.id],
	}),
	cardLabels: many(cardLabels),
}));

export const cardLabelRelations = relations(cardLabels, ({ one }) => ({
	card: one(cards, {
		fields: [cardLabels.cardId],
		references: [cards.id],
	}),
	label: one(labels, {
		fields: [cardLabels.labelId],
		references: [labels.id],
	}),
}));

export const cardChecklistRelations = relations(
	cardChecklists,
	({ one, many }) => ({
		card: one(cards, {
			fields: [cardChecklists.cardId],
			references: [cards.id],
		}),
		items: many(checklistItems),
	})
);

export const checklistItemRelations = relations(checklistItems, ({ one }) => ({
	checklist: one(cardChecklists, {
		fields: [checklistItems.checklistId],
		references: [cardChecklists.id],
	}),
}));

export const cardActivityRelations = relations(cardActivities, ({ one }) => ({
	card: one(cards, {
		fields: [cardActivities.cardId],
		references: [cards.id],
	}),
	user: one(user, {
		fields: [cardActivities.userId],
		references: [user.id],
	}),
}));
