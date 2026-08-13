import { ORPCError } from "@orpc/server";
import { db } from "@veloboard/db";
import { cardChecklists, cards, checklistItems } from "@veloboard/db/schema";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";

export const checklistRouter = {
	addItem: protectedProcedure
		.input(
			z.object({
				checklistId: z.string(),
				content: z.string().min(1, "Item content cannot be empty"),
			})
		)
		.handler(async ({ input }) => {
			const [checklist] = await db
				.select()
				.from(cardChecklists)
				.where(eq(cardChecklists.id, input.checklistId))
				.limit(1);

			if (!checklist) {
				throw new ORPCError("NOT_FOUND", { message: "Checklist not found" });
			}

			const [lastItem] = await db
				.select({ position: checklistItems.position })
				.from(checklistItems)
				.where(eq(checklistItems.checklistId, input.checklistId))
				.orderBy(desc(checklistItems.position))
				.limit(1);

			const nextPos = (lastItem?.position ?? -1) + 1;

			const [item] = await db
				.insert(checklistItems)
				.values({
					checklistId: input.checklistId,
					content: input.content,
					isCompleted: false,
					position: nextPos,
				})
				.returning();

			return item;
		}),
	create: protectedProcedure
		.input(
			z.object({
				cardId: z.string(),
				title: z.string().min(1).default("Checklist"),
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

			const [lastCl] = await db
				.select({ position: cardChecklists.position })
				.from(cardChecklists)
				.where(eq(cardChecklists.cardId, input.cardId))
				.orderBy(desc(cardChecklists.position))
				.limit(1);

			const nextPos = (lastCl?.position ?? -1) + 1;

			const [checklist] = await db
				.insert(cardChecklists)
				.values({
					cardId: input.cardId,
					position: nextPos,
					title: input.title,
				})
				.returning();

			return {
				...checklist,
				items: [],
			};
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input }) => {
			const [checklist] = await db
				.select()
				.from(cardChecklists)
				.where(eq(cardChecklists.id, input.id))
				.limit(1);

			if (!checklist) {
				throw new ORPCError("NOT_FOUND", { message: "Checklist not found" });
			}

			await db.delete(cardChecklists).where(eq(cardChecklists.id, input.id));
			return { cardId: checklist.cardId, id: input.id, success: true };
		}),

	deleteItem: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input }) => {
			const [item] = await db
				.select()
				.from(checklistItems)
				.where(eq(checklistItems.id, input.id))
				.limit(1);

			if (!item) {
				throw new ORPCError("NOT_FOUND", { message: "Item not found" });
			}

			await db.delete(checklistItems).where(eq(checklistItems.id, input.id));
			return {
				checklistId: item.checklistId,
				id: input.id,
				success: true,
			};
		}),

	updateItem: protectedProcedure
		.input(
			z.object({
				content: z.string().min(1).optional(),
				id: z.string(),
				isCompleted: z.boolean().optional(),
			})
		)
		.handler(async ({ input }) => {
			const [item] = await db
				.select()
				.from(checklistItems)
				.where(eq(checklistItems.id, input.id))
				.limit(1);

			if (!item) {
				throw new ORPCError("NOT_FOUND", { message: "Item not found" });
			}

			const [updated] = await db
				.update(checklistItems)
				.set({
					...(input.content !== undefined && { content: input.content }),
					...(input.isCompleted !== undefined && {
						isCompleted: input.isCompleted,
					}),
				})
				.where(eq(checklistItems.id, input.id))
				.returning();

			return updated;
		}),
};
