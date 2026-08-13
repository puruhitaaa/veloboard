import { ORPCError } from "@orpc/server";
import { db } from "@veloboard/db";
import {
	boards,
	cardActivities,
	cardAssignees,
	cardLabels,
	cards,
	columns,
} from "@veloboard/db/schema";
import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import { LexoRank } from "../utils/lexorank";

export const cardRouter = {
	create: protectedProcedure
		.input(
			z.object({
				assigneeIds: z.array(z.string()).optional(),
				boardId: z.string(),
				columnId: z.string(),
				description: z.string().optional(),
				dueDate: z.string().datetime().optional(),
				labelIds: z.array(z.string()).optional(),
				nextCardRank: z.string().nullable().optional(),
				prevCardRank: z.string().nullable().optional(),
				priority: z.enum(["urgent", "high", "medium", "low"]).default("medium"),
				storyPoints: z.number().int().min(0).optional(),
				title: z.string().min(1, "Title is required"),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, input.boardId))
				.limit(1);

			if (!board) {
				throw new ORPCError("NOT_FOUND", { message: "Board not found" });
			}

			const [column] = await db
				.select()
				.from(columns)
				.where(
					and(
						eq(columns.id, input.columnId),
						eq(columns.boardId, input.boardId)
					)
				)
				.limit(1);

			if (!column) {
				throw new ORPCError("NOT_FOUND", { message: "Column not found" });
			}

			// Validate WIP Limit if set (>0)
			if (column.wipLimit && column.wipLimit > 0) {
				const [currentCount] = await db
					.select({ val: count() })
					.from(cards)
					.where(eq(cards.columnId, column.id));

				if (currentCount && currentCount.val >= column.wipLimit) {
					throw new ORPCError("BAD_REQUEST", {
						message: `WIP limit of ${column.wipLimit} exceeded for column "${column.title}".`,
					});
				}
			}

			// Calculate rank
			let rank: string;
			if (
				input.prevCardRank !== undefined ||
				input.nextCardRank !== undefined
			) {
				rank = LexoRank.between(input.prevCardRank, input.nextCardRank);
			} else {
				// Put at bottom of column
				const [lastCard] = await db
					.select({ positionRank: cards.positionRank })
					.from(cards)
					.where(eq(cards.columnId, input.columnId))
					.orderBy(desc(cards.positionRank))
					.limit(1);
				rank = LexoRank.between(lastCard?.positionRank, null);
			}

			const [newCard] = await db
				.insert(cards)
				.values({
					boardId: input.boardId,
					columnId: input.columnId,
					createdById: userId,
					description: input.description,
					dueDate: input.dueDate ? new Date(input.dueDate) : null,
					positionRank: rank,
					priority: input.priority,
					storyPoints: input.storyPoints,
					title: input.title,
				})
				.returning();

			if (!newCard) {
				throw new ORPCError("INTERNAL_SERVER_ERROR", {
					message: "Failed to create card",
				});
			}

			// Assignees
			if (input.assigneeIds && input.assigneeIds.length > 0) {
				for (const uid of input.assigneeIds) {
					await db.insert(cardAssignees).values({
						cardId: newCard.id,
						userId: uid,
					});
				}
			}

			// Labels
			if (input.labelIds && input.labelIds.length > 0) {
				for (const lid of input.labelIds) {
					await db.insert(cardLabels).values({
						cardId: newCard.id,
						labelId: lid,
					});
				}
			}

			// Record activity
			await db.insert(cardActivities).values({
				cardId: newCard.id,
				data: { action: "created", title: newCard.title },
				type: "edit",
				userId,
			});

			return newCard;
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input }) => {
			const [card] = await db
				.select()
				.from(cards)
				.where(eq(cards.id, input.id))
				.limit(1);

			if (!card) {
				throw new ORPCError("NOT_FOUND", { message: "Card not found" });
			}

			await db.delete(cards).where(eq(cards.id, input.id));
			return {
				boardId: card.boardId,
				columnId: card.columnId,
				deletedCardId: input.id,
				success: true,
			};
		}),

	move: protectedProcedure
		.input(
			z.object({
				cardId: z.string(),
				newPositionRank: z.string(),
				strictWip: z.boolean().default(true),
				targetColumnId: z.string(),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [card] = await db
				.select()
				.from(cards)
				.where(eq(cards.id, input.cardId))
				.limit(1);

			if (!card) {
				throw new ORPCError("NOT_FOUND", { message: "Card not found" });
			}

			const sourceColumnId = card.columnId;
			const isCrossColumn = sourceColumnId !== input.targetColumnId;

			if (isCrossColumn) {
				const [targetCol] = await db
					.select()
					.from(columns)
					.where(eq(columns.id, input.targetColumnId))
					.limit(1);

				if (!targetCol) {
					throw new ORPCError("NOT_FOUND", {
						message: "Target column not found",
					});
				}

				if (input.strictWip && targetCol.wipLimit && targetCol.wipLimit > 0) {
					const [targetCount] = await db
						.select({ val: count() })
						.from(cards)
						.where(eq(cards.columnId, targetCol.id));

					if (targetCount && targetCount.val >= targetCol.wipLimit) {
						throw new ORPCError("BAD_REQUEST", {
							message: `WIP limit of ${targetCol.wipLimit} reached in "${targetCol.title}". Move blocked.`,
						});
					}
				}
			}

			const [updated] = await db
				.update(cards)
				.set({
					columnId: input.targetColumnId,
					positionRank: input.newPositionRank,
				})
				.where(eq(cards.id, input.cardId))
				.returning();

			if (isCrossColumn) {
				const [sourceCol] = await db
					.select()
					.from(columns)
					.where(eq(columns.id, sourceColumnId))
					.limit(1);
				const [targetCol] = await db
					.select()
					.from(columns)
					.where(eq(columns.id, input.targetColumnId))
					.limit(1);

				await db.insert(cardActivities).values({
					cardId: card.id,
					data: {
						fromColumn: sourceCol?.title || sourceColumnId,
						toColumn: targetCol?.title || input.targetColumnId,
					},
					type: "status_change",
					userId,
				});
			}

			return {
				card: updated,
				sourceColumnId,
				targetColumnId: input.targetColumnId,
			};
		}),

	setAssignees: protectedProcedure
		.input(
			z.object({
				cardId: z.string(),
				userIds: z.array(z.string()),
			})
		)
		.handler(async ({ input, context }) => {
			const currentUserId = context.session.user.id;

			const [card] = await db
				.select()
				.from(cards)
				.where(eq(cards.id, input.cardId))
				.limit(1);

			if (!card) {
				throw new ORPCError("NOT_FOUND", { message: "Card not found" });
			}

			await db
				.delete(cardAssignees)
				.where(eq(cardAssignees.cardId, input.cardId));

			for (const uid of input.userIds) {
				await db.insert(cardAssignees).values({
					cardId: input.cardId,
					userId: uid,
				});
			}

			await db.insert(cardActivities).values({
				cardId: card.id,
				data: { assigneeIds: input.userIds },
				type: "assignment",
				userId: currentUserId,
			});

			return { success: true, userIds: input.userIds };
		}),

	setLabels: protectedProcedure
		.input(
			z.object({
				cardId: z.string(),
				labelIds: z.array(z.string()),
			})
		)
		.handler(async ({ input }) => {
			const [card] = await db
				.select()
				.from(cards)
				.where(eq(cards.id, input.cardId))
				.limit(1);

			if (!card) {
				throw new ORPCError("NOT_FOUND", { message: "Card not found" });
			}

			await db.delete(cardLabels).where(eq(cardLabels.cardId, input.cardId));

			for (const lid of input.labelIds) {
				await db.insert(cardLabels).values({
					cardId: input.cardId,
					labelId: lid,
				});
			}

			return { labelIds: input.labelIds, success: true };
		}),

	update: protectedProcedure
		.input(
			z.object({
				description: z.string().nullable().optional(),
				dueDate: z.string().datetime().nullable().optional(),
				id: z.string(),
				priority: z.enum(["urgent", "high", "medium", "low"]).optional(),
				storyPoints: z.number().int().min(0).nullable().optional(),
				title: z.string().min(1).optional(),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [card] = await db
				.select()
				.from(cards)
				.where(eq(cards.id, input.id))
				.limit(1);

			if (!card) {
				throw new ORPCError("NOT_FOUND", { message: "Card not found" });
			}

			const [updated] = await db
				.update(cards)
				.set({
					...(input.title !== undefined && { title: input.title }),
					...(input.description !== undefined && {
						description: input.description,
					}),
					...(input.priority !== undefined && { priority: input.priority }),
					...(input.storyPoints !== undefined && {
						storyPoints: input.storyPoints,
					}),
					...(input.dueDate !== undefined && {
						dueDate: input.dueDate ? new Date(input.dueDate) : null,
					}),
				})
				.where(eq(cards.id, input.id))
				.returning();

			// Activity
			await db.insert(cardActivities).values({
				cardId: card.id,
				data: {
					action: "updated",
					changes: input,
				},
				type: "edit",
				userId,
			});

			return updated;
		}),
};
