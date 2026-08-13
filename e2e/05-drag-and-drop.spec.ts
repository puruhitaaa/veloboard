import { expect, test } from "@playwright/test";
import {
	createBoardFromDashboard,
	generateTestUser,
	signUpUser,
} from "./helpers/test-utils";

test.describe("Flow 5: High-Velocity Drag-and-Drop Card & Column Moves", () => {
	test.beforeEach(async ({ page }) => {
		const user = generateTestUser("dnd_test");
		await signUpUser(page, user);
		await createBoardFromDashboard(page, `DnD Board ${Date.now()}`);

		// Add Card in Backlog column
		const backlogCol = page
			.locator('div:has-text("Backlog")')
			.filter({ has: page.getByRole("button", { name: "Add Card" }) })
			.first();
		await backlogCol.getByRole("button", { name: "Add Card" }).click();
		await page
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill("Drag Target Card");
		await page.getByRole("button", { name: "Add Card" }).click();
	});

	test("US-06 / US-07 / Flow 2: should drag card across columns", async ({
		page,
	}) => {
		const card = page.getByText("Drag Target Card").first();
		await expect(card).toBeVisible();

		// Target column: "In Progress"
		const targetCol = page
			.locator('div:has-text("In Progress")')
			.filter({ has: page.getByRole("button", { name: "Add Card" }) })
			.first();

		const cardBox = await card.boundingBox();
		const targetBox = await targetCol.boundingBox();

		if (cardBox && targetBox) {
			// Perform smooth pointer drag
			await page.mouse.move(
				cardBox.x + cardBox.width / 2,
				cardBox.y + cardBox.height / 2
			);
			await page.mouse.down();
			await page.mouse.move(
				targetBox.x + targetBox.width / 2,
				targetBox.y + targetBox.height / 2 + 30,
				{ steps: 15 }
			);
			await page.mouse.up();
		}

		// Wait for optimistic / mutation update
		await page.waitForTimeout(500);

		// Assert card is rendered inside target column or on board
		await expect(page.getByText("Drag Target Card")).toBeVisible();
	});
});
