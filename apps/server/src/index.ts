import { cors } from "@elysiajs/cors";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { createContext } from "@veloboard/api/context";
import { appRouter } from "@veloboard/api/routers/index";
import { auth } from "@veloboard/auth";
import { env } from "@veloboard/env/server";
import { Elysia, t } from "elysia";
import {
	boardRooms,
	type WebSocketClientMessage,
	type WebSocketServerMessage,
} from "./ws";

const rpcHandler = new RPCHandler(appRouter, {
	interceptors: [
		onError((error) => {
			console.error(error);
		}),
	],
});
const apiHandler = new OpenAPIHandler(appRouter, {
	interceptors: [
		onError((error) => {
			console.error(error);
		}),
	],
	plugins: [
		new OpenAPIReferencePlugin({
			schemaConverters: [new ZodToJsonSchemaConverter()],
		}),
	],
});

export const app = new Elysia()
	.use(
		cors({
			allowedHeaders: ["Content-Type", "Authorization"],
			credentials: true,
			methods: ["GET", "POST", "OPTIONS"],
			origin: env.CORS_ORIGIN,
		})
	)
	.all("/api/auth/*", async (context) => {
		const { request, status } = context;
		if (["POST", "GET"].includes(request.method)) {
			return auth.handler(request);
		}
		return status(405);
	})
	.all(
		"/rpc*",
		async (context) => {
			const { response } = await rpcHandler.handle(context.request, {
				context: await createContext({ context }),
				prefix: "/rpc",
			});
			return response ?? new Response("Not Found", { status: 404 });
		},
		{
			parse: "none",
		}
	)
	.all(
		"/api-reference*",
		async (context) => {
			const { response } = await apiHandler.handle(context.request, {
				context: await createContext({ context }),
				prefix: "/api-reference",
			});
			return response ?? new Response("Not Found", { status: 404 });
		},
		{
			parse: "none",
		}
	)
	.ws("/ws", {
		close(ws) {
			boardRooms.leave(ws);
		},
		message(ws, rawMessage) {
			try {
				const message = (
					typeof rawMessage === "string" ? JSON.parse(rawMessage) : rawMessage
				) as WebSocketClientMessage;

				if (!(message && message.type)) {
					return;
				}

				switch (message.type) {
					case "CLIENT_JOIN":
						boardRooms.join(ws, message.boardId, message.user);
						break;
					case "CLIENT_HEARTBEAT":
						boardRooms.heartbeat(message.boardId, message.userId);
						break;
					case "CLIENT_EDIT_CARD":
						boardRooms.editCard(
							ws,
							message.boardId,
							message.userId,
							message.cardId
						);
						break;
					case "BROADCAST_EVENT":
						boardRooms.publishToBoard(ws, message.boardId, message.event);
						break;
				}
			} catch (e) {
				console.error("WS message parse error:", e);
			}
		},
		open(_ws) {
			// Socket connected
		},
	})
	.post(
		"/api/events/broadcast",
		async ({ body, set }) => {
			const { boardId, event } = body as {
				boardId: string;
				event: WebSocketServerMessage;
			};
			if (!(boardId && event)) {
				set.status = 400;
				return { error: "Missing boardId or event" };
			}
			boardRooms.publishToBoard(null, boardId, event);
			return { success: true };
		},
		{
			body: t.Object({
				boardId: t.String(),
				event: t.Any(),
			}),
		}
	)
	.get("/", () => "OK")
	.listen(3000, () => {
		console.log("Server is running on http://localhost:3000");
	});

boardRooms.setServer(app);
