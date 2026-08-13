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
		const backlogCol = page
			.locator('div:has-text("Backlog")')
			.filter({ has: page.getByRole("button", { name: "Add Card" }) })
			.first();
		await backlogCol.getByRole("button", { name: "Add Card" }).click();
		await page
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill("Setup PostgreSQL Lexorank indexing");
		await page.getByRole("button", { name: "Add Card" }).click();
	});

	test("US-08 / US-14: should open card drawer and update title and description", async ({
		page,
	}) => {
		// Click card to open drawer
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();
		await expect(page.getByText("Task Details")).toBeVisible();

		// Update card title
		const titleInput = page.locator('input[placeholder="Card title..."]');
		await titleInput.fill("Setup PostgreSQL Lexorank Engine");
		await titleInput.blur();

		// Update card description
		const descInput = page.locator(
			'textarea[placeholder*="Add formatted Markdown"]'
		);
		await descInput.fill(
			"## Acceptance Criteria\n- Base36 ranking\n- Fractional keys"
		);
		await descInput.blur();

		// Close drawer
		await page.locator("button:has-text('Task Details')").or(page.locator("button:has(.lucide-x)")).last().click();

		// Verify updated title on the card in board
		await expect(
			page.getByText("Setup PostgreSQL Lexorank Engine")
		).toBeVisible();
	});

	test("US-09 / US-10: should update Priority and Fibonacci Story Points", async ({
		page,
	}) => {
		// Open drawer
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();

		// Select Urgent priority
		await page.getByRole("button", { name: "urgent" }).click();

		// Select 5 Story Points
		await page.getByRole("button", { name: "5", exact: true }).click();

		// Close drawer
		await page.locator("button:has(.lucide-x)").last().click();

		// Verify card shows urgent badge and 5 SP
		await expect(page.getByText("urgent")).toBeVisible();
		await expect(page.getByText("5 SP")).toBeVisible();
	});

	test("US-11: should add checklists, checklist items, and track completion progress", async ({
		page,
	}) => {
		// Open drawer
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();

		// Add Checklist
		await page.getByRole("button", { name: "Add Checklist" }).click();
		await page
			.locator('input[placeholder*="Checklist title"]')
			.fill("Definition of Done");
		await page.getByRole("button", { name: "Create" }).click();

		await expect(page.getByText("Definition of Done")).toBeVisible();

		// Add items
		const itemInput = page.locator(
			'input[placeholder="Add checklist item..."]'
		);
		await itemInput.fill("Write migration script");
		await page.getByRole("button", { name: "Add", exact: true }).click();

		await itemInput.fill("Unit test Lexorank calculations");
		await page.getByRole("button", { name: "Add", exact: true }).click();

		// Verify items listed
		await expect(page.getByText("Write migration script")).toBeVisible();
		await expect(
			page.getByText("Unit test Lexorank calculations")
		).toBeVisible();
		await expect(page.getByText("0/2 (0%)")).toBeVisible();

		// Toggle first item to completed
		await page.locator('input[type="checkbox"]').first().click();

		// Verify progress updated to 1/2 (50%)
		await expect(page.getByText("1/2 (50%)")).toBeVisible();
	});

	test("US-18 / US-19: should add comments and display activity log", async ({
		page,
	}) => {
		// Open drawer
		await page.getByText("Setup PostgreSQL Lexorank indexing").click();

		// Add comment
		const commentInput = page.locator(
			'input[placeholder*="Write a comment with @mention"]'
		);
		const commentMsg = "Benchmarked at 10,000 ops/sec, ready for review!";
		await commentInput.fill(commentMsg);
		await page.getByRole("button", { name: "Post" }).click();

		// Verify comment appears in activity stream
		await expect(page.getByText(commentMsg)).toBeVisible();
	});

	test("US-06: should delete card with confirmation dialog", async ({
		page,
	}) => {
		// Open drawer
		const cardTitle = "Setup PostgreSQL Lexorank indexing";
		await page.getByText(cardTitle).click();

		// Click Delete in drawer
		await page.getByRole("button", { name: "Delete", exact: true }).click();
		await expect(
			page.getByRole("heading", { name: "Delete task card?" })
		).toBeVisible();

		// Confirm deletion
		await page
			.getByRole("alertdialog")
			.getByRole("button", { name: "Delete card" })
			.click();

		// Verify card is removed from board
		await expect(page.getByText(cardTitle)).not.toBeVisible();
	});
});
