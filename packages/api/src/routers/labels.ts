import { ORPCError } from "@orpc/server";
import { db } from "@veloboard/db";
import { boards, labels } from "@veloboard/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";

export const labelRouter = {
	create: protectedProcedure
		.input(
			z.object({
				boardId: z.string(),
				colorHex: z
					.string()
					.regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Invalid HEX color"),
				name: z.string().min(1, "Name is required"),
			})
		)
		.handler(async ({ input }) => {
			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, input.boardId))
				.limit(1);

			if (!board) {
				throw new ORPCError("NOT_FOUND", { message: "Board not found" });
			}

			const [newLabel] = await db
				.insert(labels)
				.values({
					boardId: input.boardId,
					colorHex: input.colorHex,
					name: input.name,
				})
				.returning();

			return newLabel;
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input }) => {
			const [label] = await db
				.select()
				.from(labels)
				.where(eq(labels.id, input.id))
				.limit(1);

			if (!label) {
				throw new ORPCError("NOT_FOUND", { message: "Label not found" });
			}

			await db.delete(labels).where(eq(labels.id, input.id));
			return { boardId: label.boardId, id: input.id, success: true };
		}),
	list: protectedProcedure
		.input(z.object({ boardId: z.string() }))
		.handler(async ({ input }) => {
			const boardLabels = await db
				.select()
				.from(labels)
				.where(eq(labels.boardId, input.boardId));
			return boardLabels;
		}),
};
