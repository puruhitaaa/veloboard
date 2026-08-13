import { ORPCError } from "@orpc/server";
import { db } from "@veloboard/db";
import { user, workspaceMembers, workspaces } from "@veloboard/db/schema";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";

export const workspaceRouter = {
	addMember: protectedProcedure
		.input(
			z.object({
				email: z.string().email(),
				role: z.enum(["admin", "member", "viewer"]).default("member"),
				workspaceId: z.string(),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [callerMembership] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, input.workspaceId),
						eq(workspaceMembers.userId, userId)
					)
				)
				.limit(1);

			if (
				!(
					callerMembership && ["owner", "admin"].includes(callerMembership.role)
				)
			) {
				throw new ORPCError("FORBIDDEN", {
					message: "Only workspace owners and admins can invite members",
				});
			}

			const [targetUser] = await db
				.select()
				.from(user)
				.where(eq(user.email, input.email))
				.limit(1);

			if (!targetUser) {
				throw new ORPCError("NOT_FOUND", {
					message: `No user found with email ${input.email}`,
				});
			}

			const [existing] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, input.workspaceId),
						eq(workspaceMembers.userId, targetUser.id)
					)
				)
				.limit(1);

			if (existing) {
				throw new ORPCError("CONFLICT", {
					message: "User is already a member of this workspace",
				});
			}

			const [member] = await db
				.insert(workspaceMembers)
				.values({
					role: input.role,
					userId: targetUser.id,
					workspaceId: input.workspaceId,
				})
				.returning();

			return member;
		}),

	create: protectedProcedure
		.input(
			z.object({
				name: z.string().min(1, "Name is required"),
				slug: z
					.string()
					.min(1)
					.regex(
						/^[a-z0-9-]+$/,
						"Slug must contain only lowercase letters, numbers, and dashes"
					),
			})
		)
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const existing = await db
				.select()
				.from(workspaces)
				.where(eq(workspaces.slug, input.slug))
				.limit(1);
			if (existing.length > 0) {
				throw new ORPCError("CONFLICT", {
					message: "A workspace with this slug already exists.",
				});
			}

			const [newWorkspace] = await db
				.insert(workspaces)
				.values({
					name: input.name,
					ownerId: userId,
					slug: input.slug,
				})
				.returning();

			if (!newWorkspace) {
				throw new ORPCError("INTERNAL_SERVER_ERROR", {
					message: "Failed to create workspace",
				});
			}

			await db.insert(workspaceMembers).values({
				role: "owner",
				userId,
				workspaceId: newWorkspace.id,
			});

			return newWorkspace;
		}),

	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input, context }) => {
			const userId = context.session.user.id;

			const [workspace] = await db
				.select()
				.from(workspaces)
				.where(eq(workspaces.id, input.id))
				.limit(1);
			if (!workspace) {
				throw new ORPCError("NOT_FOUND", { message: "Workspace not found" });
			}

			const [membership] = await db
				.select()
				.from(workspaceMembers)
				.where(
					and(
						eq(workspaceMembers.workspaceId, input.id),
						eq(workspaceMembers.userId, userId)
					)
				)
				.limit(1);

			if (!membership && workspace.ownerId !== userId) {
				throw new ORPCError("FORBIDDEN", {
					message: "Access to workspace denied",
				});
			}

			const members = await db
				.select({
					id: workspaceMembers.id,
					role: workspaceMembers.role,
					user: {
						email: user.email,
						id: user.id,
						image: user.image,
						name: user.name,
					},
				})
				.from(workspaceMembers)
				.innerJoin(user, eq(workspaceMembers.userId, user.id))
				.where(eq(workspaceMembers.workspaceId, input.id));

			return {
				...workspace,
				members,
				userRole: membership?.role ?? "owner",
			};
		}),
	list: protectedProcedure.handler(async ({ context }) => {
		const userId = context.session.user.id;

		const userMemberships = await db
			.select({
				role: workspaceMembers.role,
				workspace: workspaces,
			})
			.from(workspaceMembers)
			.innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
			.where(eq(workspaceMembers.userId, userId));

		return userMemberships.map((m) => ({
			...m.workspace,
			userRole: m.role,
		}));
	}),
};
