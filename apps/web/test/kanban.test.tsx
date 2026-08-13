import { describe, expect, it } from "vitest";
import { LexoRank } from "../src/utils/lexorank";

describe("Frontend Kanban Logic & State Engine", () => {
	it("filters cards by search query across titles and descriptions", () => {
		const sampleCards = [
			{
				description: "Use fractional indexing base36",
				id: "1",
				priority: "high" as const,
				title: "Implement Lexorank engine",
			},
			{
				description: "Canary yellow wordmark and pill buttons",
				id: "2",
				priority: "medium" as const,
				title: "Design Miro theme",
			},
			{
				description: "Real-time pub/sub channels",
				id: "3",
				priority: "urgent" as const,
				title: "Elysia WS Gateway",
			},
		];

		const search = "lexorank";
		const filtered = sampleCards.filter(
			(c) =>
				c.title.toLowerCase().includes(search) ||
				c.description.toLowerCase().includes(search)
		);

		expect(filtered.length).toBe(1);
		expect(filtered[0]?.id).toBe("1");
	});

	it("filters cards by multiple priority levels", () => {
		const sampleCards = [
			{ id: "1", priority: "urgent" },
			{ id: "2", priority: "high" },
			{ id: "3", priority: "medium" },
			{ id: "4", priority: "low" },
		];

		const activePriorities = ["urgent", "high"];
		const filtered = sampleCards.filter((c) =>
			activePriorities.includes(c.priority)
		);

		expect(filtered.length).toBe(2);
		expect(filtered.map((c) => c.id)).toEqual(["1", "2"]);
	});

	it("computes optimistic rank in <16ms when inserting between existing cards", () => {
		const start = performance.now();
		const prevRank = "0|h00000:";
		const nextRank = "0|p00000:";
		const newRank = LexoRank.between(prevRank, nextRank);
		const duration = performance.now() - start;

		expect(duration).toBeLessThan(16);
		expect(newRank > prevRank).toBe(true);
		expect(newRank < nextRank).toBe(true);
	});

	it("computes total story points accurately for agile column display", () => {
		const cards = [
			{ id: "1", storyPoints: 5 },
			{ id: "2", storyPoints: 8 },
			{ id: "3", storyPoints: null },
			{ id: "4", storyPoints: 3 },
		];

		const total = cards.reduce((acc, c) => acc + (c.storyPoints || 0), 0);
		expect(total).toBe(16);
	});
});
