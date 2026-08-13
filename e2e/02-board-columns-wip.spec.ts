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
		await expect(
			page.getByRole("heading", { level: 3, name: "Backlog" })
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 3, name: "Ready" })
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 3, name: "In Progress" })
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 3, name: "In Review" })
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 3, name: "Done" })
		).toBeVisible();
	});

	test("US-08 / Flow 3: should create cards inline within a column", async ({
		page,
	}) => {
		const backlogCol = page.locator("div.w-80", {
			has: page.getByRole("heading", { level: 3, name: "Backlog" }),
		});

		await backlogCol.getByRole("button", { name: "Add Card" }).click();

		const cardTitle = "Implement OAuth PKCE flow";
		const textarea = backlogCol.locator(
			'textarea[placeholder="What needs to be done?"]'
		);
		await expect(textarea).toBeVisible();
		await textarea.fill(cardTitle);
		await backlogCol
			.getByRole("button", { name: "Add Card" })
			.click({ force: true });

		await expect(backlogCol.getByText(cardTitle)).toBeVisible();
	});

	test("US-03 / US-04: should add a new column with WIP limits", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "New Column" }).click();
		await expect(
			page.getByRole("heading", { name: "Add Workflow Column" })
		).toBeVisible();

		const colName = "QA Verification";
		await page.locator('input[placeholder*="QA Verification"]').fill(colName);
		await page.locator('input[type="number"]').fill("2");

		await page.getByRole("button", { name: "Create Column" }).click();

		const newCol = page.locator("div.w-80", {
			has: page.getByRole("heading", { level: 3, name: colName }),
		});
		await expect(newCol).toBeVisible();
		await expect(newCol.getByText("/ 2")).toBeVisible();
	});

	test("US-04: should indicate WIP limit warning when limit is reached/exceeded", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "New Column" }).click();
		const limitedColName = "Strict Release";
		await page
			.locator('input[placeholder*="QA Verification"]')
			.fill(limitedColName);
		await page.locator('input[type="number"]').fill("1");
		await page.getByRole("button", { name: "Create Column" }).click();

		const strictCol = page.locator("div.w-80", {
			has: page.getByRole("heading", { level: 3, name: limitedColName }),
		});
		await expect(strictCol).toBeVisible();

		// Add 1st card -> WIP limit reached (1/1)
		await strictCol.getByRole("button", { name: "Add Card" }).click();
		const textarea1 = strictCol.locator(
			'textarea[placeholder="What needs to be done?"]'
		);
		await expect(textarea1).toBeVisible();
		await textarea1.fill("Card 1 in strict col");
		await strictCol
			.getByRole("button", { name: "Add Card" })
			.click({ force: true });

		await expect(strictCol.getByText("Card 1 in strict col")).toBeVisible();
		await expect(strictCol.getByText("/ 1")).toBeVisible();

		// Add 2nd card -> WIP limit exceeded (2/1)
		const addBtn2 = strictCol.getByRole("button", { name: "Add Card" });
		await expect(addBtn2).toBeVisible();
		await addBtn2.click();

		const textarea2 = strictCol.locator(
			'textarea[placeholder="What needs to be done?"]'
		);
		await expect(textarea2).toBeVisible();
		await textarea2.fill("Card 2 in strict col");
		await strictCol
			.getByRole("button", { name: "Add Card" })
			.click({ force: true });

		await expect(strictCol.getByText("Card 2 in strict col")).toBeVisible();
		await expect(strictCol.getByText("/ 1")).toBeVisible();
	});

	test("US-03: should delete a column with confirmation dialog", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "New Column" }).click();
		const tempCol = "Temporary Column";
		await page.locator('input[placeholder*="QA Verification"]').fill(tempCol);
		await page.getByRole("button", { name: "Create Column" }).click();

		const colContainer = page.locator("div.w-80", {
			has: page.getByRole("heading", { level: 3, name: tempCol }),
		});
		await expect(colContainer).toBeVisible();

		await colContainer.getByRole("button", { name: "Column actions" }).click();
		await page.getByRole("menuitem", { name: /delete column/i }).click();

		await expect(
			page.getByRole("heading", { name: "Delete Column?" })
		).toBeVisible();
		await page
			.getByRole("alertdialog")
			.getByRole("button", { name: "Delete Column" })
			.click();

		await expect(
			page.getByRole("heading", { level: 3, name: tempCol })
		).not.toBeVisible();
	});
});
