import { describe, expect, it } from "vitest";

function validateWipLimit(
	currentCount: number,
	wipLimit?: number | null,
	isMovingIn = true
): { allowed: boolean; isExceeded: boolean; message?: string } {
	if (!wipLimit || wipLimit <= 0) {
		return { allowed: true, isExceeded: false };
	}

	const nextCount = isMovingIn ? currentCount + 1 : currentCount;

	if (currentCount >= wipLimit && isMovingIn) {
		return {
			allowed: false,
			isExceeded: true,
			message: `WIP limit of ${wipLimit} reached. Move blocked.`,
		};
	}

	return {
		allowed: true,
		isExceeded: nextCount > wipLimit,
	};
}

describe("Agile WIP Limits & Flow Control Engine", () => {
	it("allows card movement when wip limit is 0 (unlimited)", () => {
		const result = validateWipLimit(10, 0, true);
		expect(result.allowed).toBe(true);
		expect(result.isExceeded).toBe(false);
	});

	it("allows card movement when column capacity is within WIP limit", () => {
		const result = validateWipLimit(2, 5, true);
		expect(result.allowed).toBe(true);
		expect(result.isExceeded).toBe(false);
	});

	it("blocks card movement when column reaches WIP limit under strict enforcement", () => {
		const result = validateWipLimit(3, 3, true);
		expect(result.allowed).toBe(false);
		expect(result.isExceeded).toBe(true);
		expect(result.message).toContain("WIP limit of 3 reached");
	});

	it("flags soft limit warning when count exceeds limit", () => {
		const result = validateWipLimit(4, 3, false);
		expect(result.allowed).toBe(true);
		expect(result.isExceeded).toBe(true);
	});
});
