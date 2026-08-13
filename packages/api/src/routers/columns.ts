import { ORPCError } from "@orpc/server";
import { db } from "@veloboard/db";
import { boards, columns, workspaceMembers } from "@veloboard/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import { LexoRank } from "../utils/lexorank";

export const columnRouter = {
	create: protectedProcedure
		.input(
			z.object({
				boardId: z.string(),
				color: z.string().optional(),
				title: z.string().min(1, "Title is required"),
				wipLimit: z.number().int().min(0).default(0),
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
					message: "Viewers cannot create columns",
				});
			}

			// Find last column rank
			const [lastCol] = await db
				.select({ positionRank: columns.positionRank })
				.from(columns)
				.where(eq(columns.boardId, input.boardId))
				.orderBy(desc(columns.positionRank))
				.limit(1);

			const newRank = LexoRank.between(lastCol?.positionRank, null);

			const [newCol] = await db
				.insert(columns)
				.values({
					boardId: input.boardId,
					color: input.color,
					positionRank: newRank,
					title: input.title,
					wipLimit: input.wipLimit,
				})
				.returning();

			return newCol;
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [col] = await db
				.select()
				.from(columns)
				.where(eq(columns.id, input.id))
				.limit(1);

			if (!col) {
				throw new ORPCError("NOT_FOUND", { message: "Column not found" });
			}

			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, col.boardId))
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
					message: "Only workspace admins and owners can delete columns",
				});
			}

			await db.delete(columns).where(eq(columns.id, input.id));
			return { success: true };
		}),

	reorder: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				newRank: z.string(),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [col] = await db
				.select()
				.from(columns)
				.where(eq(columns.id, input.id))
				.limit(1);

			if (!col) {
				throw new ORPCError("NOT_FOUND", { message: "Column not found" });
			}

			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, col.boardId))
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
					message: "Viewers cannot reorder columns",
				});
			}

			const [updated] = await db
				.update(columns)
				.set({ positionRank: input.newRank })
				.where(eq(columns.id, input.id))
				.returning();

			return updated;
		}),

	update: protectedProcedure
		.input(
			z.object({
				color: z.string().nullable().optional(),
				id: z.string(),
				title: z.string().min(1).optional(),
				wipLimit: z.number().int().min(0).optional(),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [col] = await db
				.select()
				.from(columns)
				.where(eq(columns.id, input.id))
				.limit(1);

			if (!col) {
				throw new ORPCError("NOT_FOUND", { message: "Column not found" });
			}

			const [board] = await db
				.select()
				.from(boards)
				.where(eq(boards.id, col.boardId))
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
					message: "Viewers cannot edit columns",
				});
			}

			const [updated] = await db
				.update(columns)
				.set({
					...(input.title !== undefined && { title: input.title }),
					...(input.wipLimit !== undefined && { wipLimit: input.wipLimit }),
					...(input.color !== undefined && { color: input.color }),
				})
				.where(eq(columns.id, input.id))
				.returning();

			return updated;
		}),
};
