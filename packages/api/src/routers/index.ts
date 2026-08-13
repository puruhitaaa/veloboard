import type { RouterClient } from "@orpc/server";
import { protectedProcedure, publicProcedure } from "../index";
import { activityRouter } from "./activities";
import { boardRouter } from "./boards";
import { cardRouter } from "./cards";
import { checklistRouter } from "./checklists";
import { columnRouter } from "./columns";
import { labelRouter } from "./labels";
import { workspaceRouter } from "./workspaces";

export const appRouter = {
	activities: activityRouter,
	boards: boardRouter,
	cards: cardRouter,
	checklists: checklistRouter,
	columns: columnRouter,
	healthCheck: publicProcedure.handler(() => "OK"),
	labels: labelRouter,
	privateData: protectedProcedure.handler(({ context }) => ({
		message: "This is private",
		user: context.session?.user,
	})),
	workspaces: workspaceRouter,
};

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
