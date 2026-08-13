export interface PresenceUser {
	activeCardId?: string | null;
	email: string;
	image?: string | null;
	lastSeen: number;
	name: string;
	userId: string;
}

export type WebSocketClientMessage =
	| {
			type: "CLIENT_JOIN";
			boardId: string;
			user: {
				id: string;
				name: string;
				email: string;
				image?: string | null;
			};
	  }
	| {
			type: "CLIENT_HEARTBEAT";
			boardId: string;
			userId: string;
	  }
	| {
			type: "CLIENT_EDIT_CARD";
			boardId: string;
			userId: string;
			cardId?: string | null;
	  }
	| {
			type: "BROADCAST_EVENT";
			boardId: string;
			event: WebSocketServerMessage;
	  };

export type WebSocketServerMessage =
	| {
			type: "PRESENCE_SYNC";
			boardId: string;
			presence: PresenceUser[];
	  }
	| {
			type: "CARD_MOVED";
			boardId: string;
			cardId: string;
			sourceColumnId: string;
			targetColumnId: string;
			newRank: string;
			movedBy?: { id: string; name: string };
	  }
	| {
			type: "CARD_CREATED";
			boardId: string;
			columnId: string;
			card: Record<string, unknown>;
	  }
	| {
			type: "CARD_UPDATED";
			boardId: string;
			cardId: string;
			card: Record<string, unknown>;
			updatedBy?: { id: string; name: string };
	  }
	| {
			type: "CARD_DELETED";
			boardId: string;
			cardId: string;
			columnId: string;
	  }
	| {
			type: "COLUMN_REORDERED";
			boardId: string;
			columnId: string;
			newRank: string;
	  }
	| {
			type: "COLUMN_CREATED";
			boardId: string;
			column: Record<string, unknown>;
	  }
	| {
			type: "COLUMN_UPDATED";
			boardId: string;
			column: Record<string, unknown>;
	  }
	| {
			type: "COLUMN_DELETED";
			boardId: string;
			columnId: string;
	  };

export interface SocketLike {
	publish?: (topic: string, data: string) => void;
	send?: (data: string) => void;
	subscribe?: (topic: string) => void;
}

// In-memory room and presence state
class BoardRoomManager {
	private readonly boardPresence: Map<string, Map<string, PresenceUser>> =
		new Map();
	private readonly socketRooms: Map<
		unknown,
		{ boardId: string; userId: string }
	> = new Map();
	private serverInstance: {
		server?: { publish: (t: string, d: string) => void } | null;
	} | null = null;

	setServer(server: {
		server?: { publish: (t: string, d: string) => void } | null;
	}) {
		this.serverInstance = server;
	}

	join(
		socket: SocketLike,
		boardId: string,
		user: { id: string; name: string; email: string; image?: string | null }
	) {
		socket.subscribe?.(`board:${boardId}`);
		this.socketRooms.set(socket, { boardId, userId: user.id });

		if (!this.boardPresence.has(boardId)) {
			this.boardPresence.set(boardId, new Map());
		}
		const presenceMap = this.boardPresence.get(boardId);
		if (presenceMap) {
			presenceMap.set(user.id, {
				activeCardId: null,
				email: user.email,
				image: user.image,
				lastSeen: Date.now(),
				name: user.name,
				userId: user.id,
			});
		}

		this.broadcastPresence(socket, boardId);
	}

	heartbeat(boardId: string, userId: string) {
		const presenceMap = this.boardPresence.get(boardId);
		if (presenceMap?.has(userId)) {
			const existing = presenceMap.get(userId);
			if (existing) {
				existing.lastSeen = Date.now();
			}
		}
	}

	editCard(
		socket: SocketLike,
		boardId: string,
		userId: string,
		cardId?: string | null
	) {
		const presenceMap = this.boardPresence.get(boardId);
		if (presenceMap?.has(userId)) {
			const existing = presenceMap.get(userId);
			if (existing) {
				existing.activeCardId = cardId ?? null;
				existing.lastSeen = Date.now();
				this.broadcastPresence(socket, boardId);
			}
		}
	}

	leave(socket: SocketLike) {
		const info = this.socketRooms.get(socket);
		if (info) {
			const { boardId, userId } = info;
			const presenceMap = this.boardPresence.get(boardId);
			if (presenceMap) {
				presenceMap.delete(userId);
				if (presenceMap.size === 0) {
					this.boardPresence.delete(boardId);
				} else {
					this.broadcastPresence(socket, boardId);
				}
			}
			this.socketRooms.delete(socket);
		}
	}

	broadcastPresence(socket: SocketLike, boardId: string) {
		const presenceMap = this.boardPresence.get(boardId);
		const presenceList: PresenceUser[] = presenceMap
			? Array.from(presenceMap.values())
			: [];
		const msg: WebSocketServerMessage = {
			boardId,
			presence: presenceList,
			type: "PRESENCE_SYNC",
		};
		this.publishToBoard(socket, boardId, msg);
	}

	publishToBoard(
		socket: SocketLike | null,
		boardId: string,
		message: WebSocketServerMessage
	) {
		const payload = JSON.stringify(message);
		if (socket && typeof socket.publish === "function") {
			socket.publish(`board:${boardId}`, payload);
			if (typeof socket.send === "function") {
				socket.send(payload);
			}
		} else if (this.serverInstance?.server?.publish) {
			this.serverInstance.server.publish(`board:${boardId}`, payload);
		}
	}
}

export const boardRooms = new BoardRoomManager();
