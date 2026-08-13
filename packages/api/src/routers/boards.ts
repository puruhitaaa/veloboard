import { ORPCError } from "@orpc/server";
import { db } from "@veloboard/db";
import {
	boards,
	cardAssignees,
	cardChecklists,
	cardLabels,
	cards,
	checklistItems,
	columns,
	labels,
	user,
	workspaceMembers,
} from "@veloboard/db/schema";
import { and, asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import { LexoRank } from "../utils/lexorank";

export const boardRouter = {
	create: protectedProcedure
		.input(
			z.object({
				description: z.string().optional(),
				title: z.string().min(1, "Title is required"),
				workspaceId: z.string(),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [membership] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, input.workspaceId),
						eq(workspaceMembers.userId, userId)
					)
				)
				.limit(1);

			if (!membership || membership.role === "viewer") {
				throw new ORPCError("FORBIDDEN", {
					message: "Viewers cannot create boards",
				});
			}

			const [newBoard] = await db
				.insert(boards)
				.values({
					description: input.description,
					title: input.title,
					workspaceId: input.workspaceId,
				})
				.returning();

			if (!newBoard) {
				throw new ORPCError("INTERNAL_SERVER_ERROR", {
					message: "Failed to create board",
				});
			}

			// Default columns with Lexorank ranks
			const defaultColumns = [
				{ color: "slate", title: "Backlog", wipLimit: 0 },
				{ color: "blue", title: "Ready", wipLimit: 5 },
				{ color: "amber", title: "In Progress", wipLimit: 3 },
				{ color: "purple", title: "In Review", wipLimit: 3 },
				{ color: "emerald", title: "Done", wipLimit: 0 },
			];

			for (let i = 0; i < defaultColumns.length; i++) {
				const col = defaultColumns[i];
				if (col) {
					await db.insert(columns).values({
						boardId: newBoard.id,
						color: col.color,
						positionRank: LexoRank.initial(i),
						title: col.title,
						wipLimit: col.wipLimit,
					});
				}
			}

			// Default labels
			const defaultLabels = [
				{ colorHex: "#ef4444", name: "Bug" },
				{ colorHex: "#3b82f6", name: "Feature" },
				{ colorHex: "#10b981", name: "Enhancement" },
				{ colorHex: "#ec4899", name: "Design" },
				{ colorHex: "#f59e0b", name: "Urgent Spike" },
			];

			for (const lbl of defaultLabels) {
				await db.insert(labels).values({
					boardId: newBoard.id,
					colorHex: lbl.colorHex,
					name: lbl.name,
				});
			}

			return newBoard;
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, input.id))
				.limit(1);

			if (!board) {
				throw new ORPCError("NOT_FOUND", { message: "Board not found" });
			}

			const [membership] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, board.workspaceId),
						eq(workspaceMembers.userId, userId)
					)
				)
				.limit(1);

			if (!(membership && ["owner", "admin"].includes(membership.role))) {
				throw new ORPCError("FORBIDDEN", {
					message: "Only workspace admins and owners can delete boards",
				});
			}

			await db.delete(boards).where(eq(boards.id, input.id));
			return { success: true };
		}),

	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, input.id))
				.limit(1);

			if (!board) {
				throw new ORPCError("NOT_FOUND", { message: "Board not found" });
			}

			// Verify user is in the workspace
			const [membership] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, board.workspaceId),
						eq(workspaceMembers.userId, userId)
					)
				)
				.limit(1);

			if (!membership) {
				throw new ORPCError("FORBIDDEN", {
					message: "Access to board denied",
				});
			}

			// Fetch columns
			const boardColumns = await db
				.select()
				.from(columns)
				.where(eq(columns.boardId, board.id))
				.orderBy(asc(columns.positionRank));

			// Fetch cards
			const boardCards = await db
				.select()
				.from(cards)
				.where(eq(cards.boardId, board.id))
				.orderBy(asc(cards.positionRank));

			const cardIds = boardCards.map((c) => c.id);

			// Fetch assignees
			const assigneesMap: Record<
				string,
				Array<{ id: string; name: string; email: string; image: string | null }>
			> = {};
			const labelsMap: Record<
				string,
				Array<{ id: string; name: string; colorHex: string }>
			> = {};
			const checklistsMap: Record<
				string,
				Array<{
					id: string;
					title: string;
					position: number;
					items: Array<{
						id: string;
						content: string;
						isCompleted: boolean;
						position: number;
					}>;
				}>
			> = {};

			if (cardIds.length > 0) {
				const rawAssignees = await db
					.select({
						cardId: cardAssignees.cardId,
						user: {
							email: user.email,
							id: user.id,
							image: user.image,
							name: user.name,
						},
					})
					.from(cardAssignees)
					.innerJoin(user, eq(cardAssignees.userId, user.id))
					.where(inArray(cardAssignees.cardId, cardIds));

				for (const a of rawAssignees) {
					if (!assigneesMap[a.cardId]) {
						assigneesMap[a.cardId] = [];
					}
					assigneesMap[a.cardId]?.push(a.user);
				}

				const rawLabels = await db
					.select({
						cardId: cardLabels.cardId,
						label: labels,
					})
					.from(cardLabels)
					.innerJoin(labels, eq(cardLabels.labelId, labels.id))
					.where(inArray(cardLabels.cardId, cardIds));

				for (const l of rawLabels) {
					if (!labelsMap[l.cardId]) {
						labelsMap[l.cardId] = [];
					}
					labelsMap[l.cardId]?.push(l.label);
				}

				const rawChecklists = await db
					.select()
					.from(cardChecklists)
					.where(inArray(cardChecklists.cardId, cardIds))
					.orderBy(asc(cardChecklists.position));

				const checklistIds = rawChecklists.map((c) => c.id);
				const itemsMap: Record<
					string,
					Array<{
						id: string;
						content: string;
						isCompleted: boolean;
						position: number;
					}>
				> = {};

				if (checklistIds.length > 0) {
					const rawItems = await db
						.select()
						.from(checklistItems)
						.where(inArray(checklistItems.checklistId, checklistIds))
						.orderBy(asc(checklistItems.position));

					for (const item of rawItems) {
						if (!itemsMap[item.checklistId]) {
							itemsMap[item.checklistId] = [];
						}
						itemsMap[item.checklistId]?.push(item);
					}
				}

				for (const cl of rawChecklists) {
					if (!checklistsMap[cl.cardId]) {
						checklistsMap[cl.cardId] = [];
					}
					checklistsMap[cl.cardId]?.push({
						...cl,
						items: itemsMap[cl.id] || [],
					});
				}
			}

			// Fetch board labels
			const boardLabels = await db
				.select()
				.from(labels)
				.where(eq(labels.boardId, board.id));

			// Fetch workspace members for assignment picker
			const workspaceUsers = await db
				.select({
					email: user.email,
					id: user.id,
					image: user.image,
					name: user.name,
					role: workspaceMembers.role,
				})
				.from(workspaceMembers)
				.innerJoin(user, eq(workspaceMembers.userId, user.id))
				.where(eq(workspaceMembers.workspaceId, board.workspaceId));

			const enrichedCards = boardCards.map((c) => ({
				...c,
				assignees: assigneesMap[c.id] || [],
				checklists: checklistsMap[c.id] || [],
				labels: labelsMap[c.id] || [],
			}));

			return {
				...board,
				cards: enrichedCards,
				columns: boardColumns,
				labels: boardLabels,
				userRole: membership.role,
				workspaceMembers: workspaceUsers,
			};
		}),
	list: protectedProcedure
		.input(z.object({ workspaceId: z.string() }))
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [membership] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, input.workspaceId),
						eq(workspaceMembers.userId, userId)
					)
				)
				.limit(1);

			if (!membership) {
				throw new ORPCError("FORBIDDEN", {
					message: "Access to workspace denied",
				});
			}

			const workspaceBoards = await db
				.select()
				.from(boards)
				.where(
					and(
						eq(boards.workspaceId, input.workspaceId),
						eq(boards.isArchived, false)
					)
				)
				.orderBy(asc(boards.createdAt));

			return workspaceBoards;
		}),

	update: protectedProcedure
		.input(
			z.object({
				description: z.string().optional(),
				id: z.string(),
				isArchived: z.boolean().optional(),
				title: z.string().min(1).optional(),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, input.id))
				.limit(1);

			if (!board) {
				throw new ORPCError("NOT_FOUND", { message: "Board not found" });
			}

			const [membership] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, board.workspaceId),
						eq(workspaceMembers.userId, userId)
					)
				)
				.limit(1);

			if (!membership || membership.role === "viewer") {
				throw new ORPCError("FORBIDDEN", {
					message: "Viewers cannot edit boards",
				});
			}

			const [updated] = await db
				.update(boards)
				.set({
					...(input.title !== undefined && { title: input.title }),
					...(input.description !== undefined && {
						description: input.description,
					}),
					...(input.isArchived !== undefined && {
						isArchived: input.isArchived,
					}),
				})
				.where(eq(boards.id, input.id))
				.returning();

			return updated;
		}),
};
