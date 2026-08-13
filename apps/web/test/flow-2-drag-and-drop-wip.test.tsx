import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { KanbanCard } from "../src/components/kanban/kanban-card";
import { KanbanColumn } from "../src/components/kanban/kanban-column";
import { LexoRank } from "../src/utils/lexorank";

describe("Flow 2: High-Velocity Drag-and-Drop & WIP Limits End-to-End", () => {
	it("renders Column with title, color indicator, card count, and WIP limit", () => {
		const sampleCards = [
			{
				boardId: "board-1",
				columnId: "col-in-progress",
				id: "card-1",
				positionRank: "0|h00000:",
				priority: "high" as const,
				storyPoints: 5,
				title: "Implement WebSocket Engine",
			},
			{
				boardId: "board-1",
				columnId: "col-in-progress",
				id: "card-2",
				positionRank: "0|p00000:",
				priority: "medium" as const,
				storyPoints: 3,
				title: "Optimize Lexorank calculation",
			},
		];

		render(
			<KanbanColumn
				cards={sampleCards}
				column={{
					boardId: "board-1",
					color: "amber",
					id: "col-in-progress",
					positionRank: "0|h00000:",
					title: "In Progress",
					wipLimit: 3,
				}}
				onAddCard={vi.fn()}
				onCardClick={vi.fn()}
			/>
		);

		expect(screen.getByText("In Progress")).toBeDefined();
		// Card Count & WIP limit badge "2 / 3"
		expect(screen.getByText("2")).toBeDefined();
		expect(screen.getByText("/ 3")).toBeDefined();
		// Column Story Points total: 5 + 3 = 8 SP
		expect(screen.getByText("8 SP")).toBeDefined();

		// Cards inside column
		expect(screen.getByText("Implement WebSocket Engine")).toBeDefined();
		expect(screen.getByText("Optimize Lexorank calculation")).toBeDefined();
	});

	it("displays warning badge when column WIP limit is reached or exceeded", () => {
		const threeCards = [
			{
				boardId: "b1",
				columnId: "col-tight",
				id: "c1",
				positionRank: "0|h00000:",
				priority: "low" as const,
				title: "Task 1",
			},
			{
				boardId: "b1",
				columnId: "col-tight",
				id: "c2",
				positionRank: "0|p00000:",
				priority: "low" as const,
				title: "Task 2",
			},
			{
				boardId: "b1",
				columnId: "col-tight",
				id: "c3",
				positionRank: "0|x00000:",
				priority: "low" as const,
				title: "Task 3",
			},
			{
				boardId: "b1",
				columnId: "col-tight",
				id: "c4",
				positionRank: "0|z00000:",
				priority: "urgent" as const,
				title: "Task 4 (Exceeding)",
			},
		];

		const { container } = render(
			<KanbanColumn
				cards={threeCards}
				column={{
					boardId: "b1",
					color: "purple",
					id: "col-tight",
					positionRank: "0|h00000:",
					title: "Review",
					wipLimit: 3,
				}}
				onAddCard={vi.fn()}
				onCardClick={vi.fn()}
			/>
		);

		// 4 / 3 WIP limit exceeded - should have alert triangle and rose background
		expect(container.querySelector(".text-rose-700")).not.toBeNull();
		expect(screen.getByText("4")).toBeDefined();
	});

	it("computes instantaneous Lexorank for intra-column reordering (top, between, bottom)", () => {
		const existingCards = [
			{ id: "c1", positionRank: "0|h00000:" },
			{ id: "c2", positionRank: "0|p00000:" },
			{ id: "c3", positionRank: "0|x00000:" },
		];

		// 1. Move to top (before c1)
		const topRank = LexoRank.between(null, existingCards[0].positionRank);
		expect(topRank < existingCards[0].positionRank).toBe(true);

		// 2. Move between c1 and c2
		const middleRank = LexoRank.between(
			existingCards[0].positionRank,
			existingCards[1].positionRank
		);
		expect(middleRank > existingCards[0].positionRank).toBe(true);
		expect(middleRank < existingCards[1].positionRank).toBe(true);

		// 3. Move to bottom (after c3)
		const bottomRank = LexoRank.between(existingCards[2].positionRank, null);
		expect(bottomRank > existingCards[2].positionRank).toBe(true);
	});

	it("handles consecutive tight fractional reorderings without string overflow", () => {
		let currentRank = "0|h00000:";
		const targetUpperBound = "0|h00001:";

		const intermediateRanks: string[] = [];
		for (let i = 0; i < 5; i++) {
			const nextRank = LexoRank.between(currentRank, targetUpperBound);
			expect(nextRank > currentRank).toBe(true);
			expect(nextRank < targetUpperBound).toBe(true);
			intermediateRanks.push(nextRank);
			currentRank = nextRank;
		}

		// Ensure strictly ascending monotonicity
		for (let i = 0; i < intermediateRanks.length - 1; i++) {
			expect(intermediateRanks[i] < intermediateRanks[i + 1]).toBe(true);
		}
	});

	it("renders active editing badge on card when another teammate is editing", () => {
		render(
			<KanbanCard
				card={{
					activeEditingUsers: [
						{ email: "sarah@company.com", name: "Sarah TechLead" },
					],
					boardId: "board-1",
					columnId: "col-1",
					id: "card-active-edit",
					positionRank: "0|h00000:",
					priority: "urgent",
					title: "Realtime Synchronization Spike",
				}}
				onClick={vi.fn()}
			/>
		);

		expect(screen.getByText("Sarah TechLead editing")).toBeDefined();
	});
});
