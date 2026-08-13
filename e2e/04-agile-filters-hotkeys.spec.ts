import { expect, test } from "@playwright/test";
import {
	createBoardFromDashboard,
	generateTestUser,
	signUpUser,
} from "./helpers/test-utils";

test.describe("Flow 4: Agile Filtering, Search & Keyboard Shortcuts", () => {
	test.beforeEach(async ({ page }) => {
		const user = generateTestUser("filter_test");
		await signUpUser(page, user);
		await createBoardFromDashboard(page, `Agile Flow Board ${Date.now()}`);

		// Add Card A (Urgent)
		const backlogCol = page.locator("div.w-80", {
			has: page.getByRole("heading", { level: 3, name: "Backlog" }),
		});
		await backlogCol.getByRole("button", { name: "Add Card" }).click();
		await backlogCol
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill("Database migrations schema");
		await backlogCol.getByRole("button", { name: "Add Card" }).click();

		// Add Card B (Low)
		await backlogCol.getByRole("button", { name: "Add Card" }).click();
		await backlogCol
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill("Frontend design system");
		await backlogCol.getByRole("button", { name: "Add Card" }).click();

		// Set Card A to urgent priority
		await page.getByText("Database migrations schema").click();
		await page
			.locator("div.slide-in-from-right")
			.getByRole("button", { name: "urgent", exact: true })
			.click();
		await page
			.locator("div.slide-in-from-right")
			.locator("button:has(.lucide-x)")
			.last()
			.click();
	});

	test("US-20: should filter cards instantly via search input", async ({
		page,
	}) => {
		const searchInput = page.locator(
			'input[placeholder*="Search cards... (Press / to focus)"]'
		);

		// Type search query
		await searchInput.fill("Database");

		// Card A visible, Card B hidden
		await expect(page.getByText("Database migrations schema")).toBeVisible();
		await expect(page.getByText("Frontend design system")).not.toBeVisible();

		// Clear search
		await searchInput.fill("");
		await expect(page.getByText("Database migrations schema")).toBeVisible();
		await expect(page.getByText("Frontend design system")).toBeVisible();
	});

	test("US-20: should filter cards by priority chip", async ({ page }) => {
		// Click urgent filter chip in filter bar
		const urgentChip = page
			.locator("div.border-b")
			.getByRole("button", { name: "urgent", exact: true });
		await urgentChip.click();

		// Card A is urgent -> visible; Card B is medium -> hidden
		await expect(page.getByText("Database migrations schema")).toBeVisible();
		await expect(page.getByText("Frontend design system")).not.toBeVisible();

		// Click Clear filters
		await page.getByRole("button", { name: "Clear filters" }).click();
		await expect(page.getByText("Frontend design system")).toBeVisible();
	});

	test("US-21: should support global hotkeys (/ for search, ? for shortcuts, Escape)", async ({
		page,
	}) => {
		// Press '/' key to focus search filter
		await page.keyboard.press("/");
		const searchInput = page.locator(
			'input[placeholder*="Search cards... (Press / to focus)"]'
		);
		await expect(searchInput).toBeFocused();

		// Press Escape to blur
		await page.keyboard.press("Escape");
		await expect(searchInput).not.toBeFocused();

		// Press '?' key to open keyboard shortcuts dialog
		await page.keyboard.press("?");
		await expect(
			page.getByRole("heading", { name: "Keyboard Shortcuts" })
		).toBeVisible();
		await expect(
			page.getByText("Focus agile search and filter bar")
		).toBeVisible();

		// Press Escape to close dialog
		await page.keyboard.press("Escape");
		await expect(
			page.getByRole("heading", { name: "Keyboard Shortcuts" })
		).not.toBeVisible();
	});

	test("US-21: should open Quick Jump command palette via trigger or hotkey", async ({
		page,
	}) => {
		// Open quick jump
		const quickJumpBtn = page.getByRole("button", { name: /quick jump/i });
		if (await quickJumpBtn.isVisible()) {
			await quickJumpBtn.click();
		} else {
			await page.keyboard.press("Control+k");
		}

		await expect(
			page.locator('input[placeholder*="Type a board name"]')
		).toBeVisible();

		// Close quick jump dialog with Escape
		await page.keyboard.press("Escape");
		await expect(
			page.locator('input[placeholder*="Type a board name"]')
		).not.toBeVisible();
	});
});
