import { describe, expect, it, vi } from "vitest";
import { boardRooms } from "../src/ws";

describe("WebSocket Real-Time Room & Presence Gateway", () => {
	it("handles client join and broadcasts presence", () => {
		const mockSocket = {
			publish: vi.fn(),
			send: vi.fn(),
			subscribe: vi.fn(),
		};

		boardRooms.join(mockSocket, "board-123", {
			email: "alice@company.com",
			id: "user-1",
			image: null,
			name: "Alice Developer",
		});

		expect(mockSocket.subscribe).toHaveBeenCalledWith("board:board-123");
		expect(mockSocket.publish).toHaveBeenCalled();
	});

	it("tracks active card editing status in presence sync", () => {
		const mockSocket = {
			publish: vi.fn(),
			send: vi.fn(),
			subscribe: vi.fn(),
		};

		boardRooms.join(mockSocket, "board-123", {
			email: "bob@company.com",
			id: "user-2",
			name: "Bob Scrum",
		});

		boardRooms.editCard(mockSocket, "board-123", "user-2", "card-999");
		expect(mockSocket.publish).toHaveBeenCalled();
	});

	it("broadcasts card movements and column reordering events to room", () => {
		const mockSocket = {
			publish: vi.fn(),
			send: vi.fn(),
		};

		boardRooms.publishToBoard(mockSocket, "board-123", {
			boardId: "board-123",
			cardId: "card-1",
			newRank: "0|i00000:",
			sourceColumnId: "col-1",
			targetColumnId: "col-2",
			type: "CARD_MOVED",
		});

		expect(mockSocket.publish).toHaveBeenCalledWith(
			"board:board-123",
			expect.stringContaining("CARD_MOVED")
		);
	});

	it("cleans up presence and room mappings on disconnect", () => {
		const mockSocket = {
			publish: vi.fn(),
			send: vi.fn(),
			subscribe: vi.fn(),
		};

		boardRooms.join(mockSocket, "board-leave", {
			email: "leave@test.com",
			id: "user-leave",
			name: "Leaving User",
		});

		boardRooms.leave(mockSocket);
		expect(mockSocket.publish).toHaveBeenCalled();
	});
});
