import { describe, expect, it } from "vitest";
import { extractRankString, LexoRank } from "../src/utils/lexorank";

describe("Lexorank Fractional Indexing Engine", () => {
	it("generates initial ranks with canonical spacing", () => {
		const r0 = LexoRank.initial(0);
		const r1 = LexoRank.initial(1);
		const r2 = LexoRank.initial(2);

		expect(r0).toBe("0|h00000:");
		expect(r1).toBe("0|p00000:");
		expect(r2).toBe("0|x00000:");

		expect(r0 < r1).toBe(true);
		expect(r1 < r2).toBe(true);
	});

	it("calculates deterministic midpoint between two ranks", () => {
		const r0 = "0|h00000:";
		const r1 = "0|p00000:";

		const mid = LexoRank.between(r0, r1);
		expect(mid > r0).toBe(true);
		expect(mid < r1).toBe(true);
	});

	it("calculates rank before a given rank", () => {
		const first = "0|h00000:";
		const before = LexoRank.between(null, first);

		expect(before < first).toBe(true);
	});

	it("calculates rank after a given rank", () => {
		const last = "0|z00000:";
		const after = LexoRank.between(last, null);

		expect(after > last).toBe(true);
	});

	it("handles consecutive tight insertions without collision", () => {
		let currentPrev = LexoRank.initial(0);
		const currentNext = LexoRank.initial(1);

		const generatedRanks: string[] = [currentPrev];

		for (let i = 0; i < 10; i++) {
			const mid = LexoRank.between(currentPrev, currentNext);
			expect(mid > currentPrev).toBe(true);
			expect(mid < currentNext).toBe(true);
			generatedRanks.push(mid);
			currentPrev = mid;
		}

		// Verify strict ascending order
		for (let i = 0; i < generatedRanks.length - 1; i++) {
			expect(generatedRanks[i] < generatedRanks[i + 1]).toBe(true);
		}
	});

	it("extracts bucket and raw string properly", () => {
		const extracted = extractRankString("0|abc123z:");
		expect(extracted.bucket).toBe("0");
		expect(extracted.raw).toBe("abc123z");
	});
});
