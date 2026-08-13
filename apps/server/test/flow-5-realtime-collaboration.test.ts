import { describe, expect, it, vi } from "vitest";
import { boardRooms } from "../src/ws";

describe("Flow 5: Real-Time Multi-User Collaboration & WebSocket Events End-to-End", () => {
	it("synchronizes presence across multiple concurrent users in a board room", () => {
		const socketUserA = {
			publish: vi.fn(),
			send: vi.fn(),
			subscribe: vi.fn(),
		};
		const socketUserB = {
			publish: vi.fn(),
			send: vi.fn(),
			subscribe: vi.fn(),
		};

		// User A connects to sprint-24 board
		boardRooms.join(socketUserA, "board-sprint-24", {
			email: "alice@company.com",
			id: "user-alice",
			image: "https://avatar.com/alice.png",
			name: "Alice Frontend",
		});

		expect(socketUserA.subscribe).toHaveBeenCalledWith("board:board-sprint-24");
		expect(socketUserA.publish).toHaveBeenCalledWith(
			"board:board-sprint-24",
			expect.stringContaining("PRESENCE_SYNC")
		);

		// User B connects to same board
		boardRooms.join(socketUserB, "board-sprint-24", {
			email: "bob@company.com",
			id: "user-bob",
			name: "Bob Backend",
		});

		expect(socketUserB.subscribe).toHaveBeenCalledWith("board:board-sprint-24");
		expect(socketUserB.publish).toHaveBeenCalledWith(
			"board:board-sprint-24",
			expect.stringContaining("PRESENCE_SYNC")
		);
	});

	it("broadcasts active card editing indicator when a user opens a card drawer", () => {
		const socketUser = {
			publish: vi.fn(),
			send: vi.fn(),
			subscribe: vi.fn(),
		};

		boardRooms.join(socketUser, "board-sprint-24", {
			email: "alice@company.com",
			id: "user-alice",
			name: "Alice Frontend",
		});

		// User opens card drawer for "card-123"
		boardRooms.editCard(
			socketUser,
			"board-sprint-24",
			"user-alice",
			"card-123"
		);

		expect(socketUser.publish).toHaveBeenCalledWith(
			"board:board-sprint-24",
			expect.stringContaining("card-123")
		);

		// User closes drawer (activeCardId = null)
		boardRooms.editCard(socketUser, "board-sprint-24", "user-alice", null);
		expect(socketUser.publish).toHaveBeenCalledWith(
			"board:board-sprint-24",
			expect.stringContaining("PRESENCE_SYNC")
		);
	});

	it("broadcasts all lifecycle events: CARD_CREATED, CARD_UPDATED, CARD_DELETED, COLUMN_CREATED, COLUMN_REORDERED", () => {
		const socket = {
			publish: vi.fn(),
			send: vi.fn(),
		};

		// CARD_CREATED
		boardRooms.publishToBoard(socket, "board-1", {
			boardId: "board-1",
			card: { id: "c1", title: "New Task" },
			columnId: "col-1",
			type: "CARD_CREATED",
		});
		expect(socket.publish).toHaveBeenCalledWith(
			"board:board-1",
			expect.stringContaining("CARD_CREATED")
		);

		// CARD_UPDATED
		boardRooms.publishToBoard(socket, "board-1", {
			boardId: "board-1",
			card: { priority: "urgent" },
			cardId: "c1",
			type: "CARD_UPDATED",
		});
		expect(socket.publish).toHaveBeenCalledWith(
			"board:board-1",
			expect.stringContaining("CARD_UPDATED")
		);

		// CARD_DELETED
		boardRooms.publishToBoard(socket, "board-1", {
			boardId: "board-1",
			cardId: "c1",
			columnId: "col-1",
			type: "CARD_DELETED",
		});
		expect(socket.publish).toHaveBeenCalledWith(
			"board:board-1",
			expect.stringContaining("CARD_DELETED")
		);

		// COLUMN_CREATED
		boardRooms.publishToBoard(socket, "board-1", {
			boardId: "board-1",
			column: { id: "col-new", title: "QA" },
			type: "COLUMN_CREATED",
		});
		expect(socket.publish).toHaveBeenCalledWith(
			"board:board-1",
			expect.stringContaining("COLUMN_CREATED")
		);

		// COLUMN_REORDERED
		boardRooms.publishToBoard(socket, "board-1", {
			boardId: "board-1",
			columnId: "col-new",
			newRank: "0|i00000:",
			type: "COLUMN_REORDERED",
		});
		expect(socket.publish).toHaveBeenCalledWith(
			"board:board-1",
			expect.stringContaining("COLUMN_REORDERED")
		);
	});
});
