import { ORPCError } from "@orpc/server";
import { db } from "@veloboard/db";
import { cardActivities, cards, user } from "@veloboard/db/schema";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";

export const activityRouter = {
	addComment: protectedProcedure
		.input(
			z.object({
				cardId: z.string(),
				comment: z.string().min(1, "Comment cannot be empty"),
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

			const [activity] = await db
				.insert(cardActivities)
				.values({
					cardId: input.cardId,
					data: {
						comment: input.comment,
					},
					type: "comment",
					userId,
				})
				.returning();

			const [userRecord] = await db
				.select({
					email: user.email,
					id: user.id,
					image: user.image,
					name: user.name,
				})
				.from(user)
				.where(eq(user.id, userId))
				.limit(1);

			return {
				...activity,
				user: userRecord,
			};
		}),
	listByCard: protectedProcedure
		.input(z.object({ cardId: z.string() }))
		.handler(async ({ input }) => {
			const activities = await db
				.select({
					createdAt: cardActivities.createdAt,
					data: cardActivities.data,
					id: cardActivities.id,
					type: cardActivities.type,
					user: {
						email: user.email,
						id: user.id,
						image: user.image,
						name: user.name,
					},
				})
				.from(cardActivities)
				.innerJoin(user, eq(cardActivities.userId, user.id))
				.where(eq(cardActivities.cardId, input.cardId))
				.orderBy(desc(cardActivities.createdAt));

			return activities;
		}),
};
