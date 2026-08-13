import { expect, test } from "@playwright/test";
import {
	createBoardFromDashboard,
	generateTestUser,
	signUpUser,
} from "./helpers/test-utils";

test.describe("Flow 3: Card Quick Triage, Deep Edit & Agile Anatomy", () => {
	test.beforeEach(async ({ page }) => {
		const user = generateTestUser("card_test");
		await signUpUser(page, user);
		await createBoardFromDashboard(page, `Sprint Board ${Date.now()}`);

		// Add an initial card in Backlog column
		const backlogCol = page.locator("div.w-80", {
			has: page.getByRole("heading", { level: 3, name: "Backlog" }),
		});
		await backlogCol.getByRole("button", { name: "Add Card" }).click();
		await backlogCol
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill("Setup PostgreSQL Lexorank indexing");
		await backlogCol.getByRole("button", { name: "Add Card" }).click();
	});

	test("US-08 / US-14: should open card drawer and update title and description", async ({
		page,
	}) => {
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();
		await expect(page.getByText("Task Details")).toBeVisible();

		const titleInput = page.locator('input[placeholder="Card title..."]');
		await titleInput.fill("Setup PostgreSQL Lexorank Engine");
		await titleInput.blur();

		const descInput = page.locator(
			'textarea[placeholder*="Add formatted Markdown"]'
		);
		await descInput.fill(
			"## Acceptance Criteria\n- Base36 ranking\n- Fractional keys"
		);
		await descInput.blur();

		await page
			.locator("div.slide-in-from-right")
			.locator("button:has(.lucide-x)")
			.last()
			.click();

		await expect(
			page.getByText("Setup PostgreSQL Lexorank Engine")
		).toBeVisible();
	});

	test("US-09 / US-10: should update Priority and Fibonacci Story Points", async ({
		page,
	}) => {
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();

		await page
			.locator("div.slide-in-from-right")
			.getByRole("button", { name: "urgent", exact: true })
			.click();

		await page
			.locator("div.slide-in-from-right")
			.getByRole("button", { name: "5", exact: true })
			.click();

		await page
			.locator("div.slide-in-from-right")
			.locator("button:has(.lucide-x)")
			.last()
			.click();

		const card = page.locator("div.group", {
			hasText: "Setup PostgreSQL Lexorank indexing",
		});
		await expect(card.getByText("urgent")).toBeVisible();
		await expect(card.getByText("5 SP")).toBeVisible();
	});

	test("US-11: should add checklists, checklist items, and track completion progress", async ({
		page,
	}) => {
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();

		// Add Checklist
		await page
			.locator("div.slide-in-from-right")
			.getByRole("button", { name: "Add Checklist" })
			.click();
		await page
			.locator('input[placeholder*="Checklist title"]')
			.fill("Definition of Done");
		await page
			.locator("div.slide-in-from-right")
			.getByRole("button", { name: "Create" })
			.click();

		const drawer = page.locator("div.slide-in-from-right");
		await expect(drawer.getByText("Definition of Done")).toBeVisible();

		// Add item 1
		const itemInput = drawer.locator(
			'input[placeholder="Add checklist item..."]'
		);
		await itemInput.fill("Write migration script");
		await drawer.getByRole("button", { name: "Add", exact: true }).click();
		await expect(drawer.getByText("Write migration script")).toBeVisible();

		// Add item 2
		await itemInput.fill("Unit test Lexorank calculations");
		await drawer.getByRole("button", { name: "Add", exact: true }).click();
		await expect(
			drawer.getByText("Unit test Lexorank calculations")
		).toBeVisible();

		// Toggle first item to completed
		await drawer.locator('input[type="checkbox"]').first().click();

		// Verify progress updated
		await expect(drawer.getByText("1/2 (50%)")).toBeVisible();
	});

	test("US-18 / US-19: should add comments and display activity log", async ({
		page,
	}) => {
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();

		const commentInput = page
			.locator("div.slide-in-from-right")
			.locator('input[placeholder*="Write a comment with @mention"]');
		const commentMsg = "Benchmarked at 10,000 ops/sec, ready for review!";
		await commentInput.fill(commentMsg);
		await page
			.locator("div.slide-in-from-right")
			.getByRole("button", { name: "Post" })
			.click();

		await expect(page.getByText(commentMsg)).toBeVisible();
	});

	test("US-06: should delete card with confirmation dialog", async ({
		page,
	}) => {
		const cardTitle = "Setup PostgreSQL Lexorank indexing";
		await page.getByText(cardTitle).click();

		await page
			.locator("div.slide-in-from-right")
			.getByRole("button", { name: "Delete", exact: true })
			.click();
		await expect(
			page.getByRole("heading", { name: "Delete task card?" })
		).toBeVisible();

		await page
			.getByRole("alertdialog")
			.getByRole("button", { name: "Delete card" })
			.click();

		await expect(
			page.getByRole("heading", { name: "Delete task card?" })
		).not.toBeVisible();
		await expect(page.getByText(cardTitle)).not.toBeVisible();
	});
});
