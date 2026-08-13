import { expect, test } from "@playwright/test";
import {
	createBoardFromDashboard,
	generateTestUser,
	signUpUser,
} from "./helpers/test-utils";

test.describe("Flow 2: Board Columns, WIP Limits & Inline Card Creation", () => {
	test.beforeEach(async ({ page }) => {
		const user = generateTestUser("col_test");
		await signUpUser(page, user);
		await createBoardFromDashboard(page, `Kanban Board ${Date.now()}`);
	});

	test("US-03: should render default workflow columns", async ({ page }) => {
		await expect(page.getByText("Backlog")).toBeVisible();
		await expect(page.getByText("Ready")).toBeVisible();
		await expect(page.getByText("In Progress")).toBeVisible();
		await expect(page.getByText("In Review")).toBeVisible();
		await expect(page.getByText("Done")).toBeVisible();
	});

	test("US-08 / Flow 3: should create cards inline within a column", async ({
		page,
	}) => {
		// Find Backlog column and click its Add Card button
		const backlogCol = page
			.locator('div:has-text("Backlog")')
			.filter({ has: page.getByRole("button", { name: "Add Card" }) })
			.first();

		await backlogCol.getByRole("button", { name: "Add Card" }).click();

		// Type card title and press Enter
		const cardTitle = "Implement OAuth PKCE flow";
		await page
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill(cardTitle);
		await page.getByRole("button", { name: "Add Card" }).click();

		// Verify card appears in the column
		await expect(page.getByText(cardTitle)).toBeVisible();
	});

	test("US-03 / US-04: should add a new column with WIP limits", async ({
		page,
	}) => {
		// Open New Column dialog
		await page.getByRole("button", { name: "New Column" }).click();
		await expect(
			page.getByRole("heading", { name: "Add Workflow Column" })
		).toBeVisible();

		const colName = "QA Verification";
		await page.locator('input[placeholder*="QA Verification"]').fill(colName);
		await page.locator('input[type="number"]').fill("2"); // WIP limit of 2

		await page.getByRole("button", { name: "Create Column" }).click();

		// Verify new column is rendered with WIP limit badge "0 / 2"
		await expect(page.getByText(colName)).toBeVisible();
		await expect(page.getByText("0 / 2")).toBeVisible();
	});

	test("US-04: should indicate WIP limit warning when limit is reached/exceeded", async ({
		page,
	}) => {
		// Create column with WIP limit of 1
		await page.getByRole("button", { name: "New Column" }).click();
		const limitedColName = "Strict Release";
		await page
			.locator('input[placeholder*="QA Verification"]')
			.fill(limitedColName);
		await page.locator('input[type="number"]').fill("1");
		await page.getByRole("button", { name: "Create Column" }).click();

		await expect(page.getByText(limitedColName)).toBeVisible();

		// Add 1st card -> WIP limit reached (1/1)
		const colLocator = page
			.locator(`div:has-text("${limitedColName}")`)
			.filter({ has: page.getByRole("button", { name: "Add Card" }) })
			.first();
		await colLocator.getByRole("button", { name: "Add Card" }).click();
		await page
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill("Card 1 in strict col");
		await page.getByRole("button", { name: "Add Card" }).click();

		await expect(page.getByText("1 / 1")).toBeVisible();

		// Add 2nd card -> WIP limit exceeded (2/1)
		await colLocator.getByRole("button", { name: "Add Card" }).click();
		await page
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill("Card 2 in strict col");
		await page.getByRole("button", { name: "Add Card" }).click();

		await expect(page.getByText("2 / 1")).toBeVisible();
	});

	test("US-03: should delete a column with confirmation dialog", async ({
		page,
	}) => {
		// Create temporary column
		await page.getByRole("button", { name: "New Column" }).click();
		const tempCol = "Temporary Column";
		await page.locator('input[placeholder*="QA Verification"]').fill(tempCol);
		await page.getByRole("button", { name: "Create Column" }).click();

		await expect(page.getByText(tempCol)).toBeVisible();

		// Click column actions menu
		const colContainer = page
			.locator(`div:has-text("${tempCol}")`)
			.filter({ has: page.getByRole("button", { name: "Column actions" }) })
			.first();
		await colContainer
			.getByRole("button", { name: "Column actions" })
			.first()
			.click();

		await page.getByRole("menuitem", { name: /delete column/i }).click();

		// Confirm deletion in AlertDialog
		await expect(
			page.getByRole("heading", { name: "Delete Column?" })
		).toBeVisible();
		await page
			.getByRole("alertdialog")
			.getByRole("button", { name: "Delete Column" })
			.click();

		// Verify column is deleted
		await expect(page.getByText(tempCol)).not.toBeVisible();
	});
});
