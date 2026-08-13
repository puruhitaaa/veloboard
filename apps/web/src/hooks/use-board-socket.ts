import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { orpc } from "../utils/orpc";

export interface PresenceUser {
	activeCardId?: string | null;
	email: string;
	image?: string | null;
	lastSeen: number;
	name: string;
	userId: string;
}

export function useBoardSocket({
	boardId,
	user,
}: {
	boardId: string;
	user?: {
		id: string;
		name: string;
		email: string;
		image?: string | null;
	} | null;
}) {
	const queryClient = useQueryClient();
	const socketRef = useRef<WebSocket | null>(null);
	const [isConnected, setIsConnected] = useState(false);
	const [presenceUsers, setPresenceUsers] = useState<PresenceUser[]>([]);

	useEffect(() => {
		if (!(boardId && user)) {
			return;
		}

		let isCleanedUp = false;
		let heartbeatTimer: any = null;
		let reconnectTimer: any = null;

		function connect() {
			const serverUrl =
				import.meta.env.VITE_SERVER_URL || window.location.origin;
			const wsProtocol = serverUrl.startsWith("https") ? "wss:" : "ws:";
			const wsHost = serverUrl.replace(/^https?:\/\//, "");
			const wsUrl = `${wsProtocol}//${wsHost}/ws`;

			const ws = new WebSocket(wsUrl);
			socketRef.current = ws;

			ws.onopen = () => {
				if (isCleanedUp) {
					ws.close();
					return;
				}
				setIsConnected(true);
				// Send join message
				ws.send(
					JSON.stringify({
						boardId,
						type: "CLIENT_JOIN",
						user: {
							email: user.email,
							id: user.id,
							image: user.image,
							name: user.name,
						},
					})
				);

				// Start heartbeat every 15s
				heartbeatTimer = setInterval(() => {
					if (ws.readyState === WebSocket.OPEN) {
						ws.send(
							JSON.stringify({
								boardId,
								type: "CLIENT_HEARTBEAT",
								userId: user.id,
							})
						);
					}
				}, 15_000);
			};

			ws.onmessage = (event) => {
				try {
					const data = JSON.parse(event.data);
					if (data.type === "PRESENCE_SYNC" && data.boardId === boardId) {
						setPresenceUsers(data.presence || []);
					} else if (
						data.boardId === boardId &&
						[
							"CARD_MOVED",
							"CARD_UPDATED",
							"CARD_CREATED",
							"CARD_DELETED",
							"COLUMN_REORDERED",
							"COLUMN_CREATED",
							"COLUMN_UPDATED",
							"COLUMN_DELETED",
						].includes(data.type)
					) {
						// Invalidate and refetch board query so remote peers see animated updates
						queryClient.invalidateQueries({
							queryKey: orpc.boards.getById.queryOptions({
								input: { id: boardId },
							}).queryKey,
						});
					}
				} catch (e) {
					console.error("Failed to parse WS payload", e);
				}
			};

			ws.onclose = () => {
				setIsConnected(false);
				clearInterval(heartbeatTimer);
				if (!isCleanedUp) {
					reconnectTimer = setTimeout(connect, 3000);
				}
			};

			ws.onerror = (err) => {
				console.warn("Board WS error:", err);
				ws.close();
			};
		}

		connect();

		return () => {
			isCleanedUp = true;
			clearInterval(heartbeatTimer);
			clearTimeout(reconnectTimer);
			if (socketRef.current) {
				socketRef.current.close();
			}
		};
	}, [boardId, user?.id, queryClient]);

	const broadcastEditCard = (cardId?: string | null) => {
		if (
			socketRef.current &&
			socketRef.current.readyState === WebSocket.OPEN &&
			user
		) {
			socketRef.current.send(
				JSON.stringify({
					boardId,
					cardId,
					type: "CLIENT_EDIT_CARD",
					userId: user.id,
				})
			);
		}
	};

	const broadcastEvent = (event: any) => {
		if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
			socketRef.current.send(
				JSON.stringify({
					boardId,
					event,
					type: "BROADCAST_EVENT",
				})
			);
		}
	};

	return {
		broadcastEditCard,
		broadcastEvent,
		isConnected,
		presenceUsers,
	};
}
