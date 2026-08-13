import { type Page, expect } from "@playwright/test";

export interface TestUser {
	email: string;
	name: string;
	password: string;
}

export function generateTestUser(prefix = "agile_user"): TestUser {
	const timestamp = Date.now();
	const random = Math.random().toString(36).substring(2, 7);
	return {
		email: `${prefix}_${timestamp}_${random}@veloboard.test`,
		name: `Test User ${random.toUpperCase()}`,
		password: "Password123!",
	};
}

export async function signUpUser(page: Page, user: TestUser) {
	await page.goto("/login");

	// Switch to Sign Up mode if not already
	const createAccountTab = page.getByRole("button", { name: "Create Account" });
	if (await createAccountTab.isVisible()) {
		await createAccountTab.click();
	}

	await page.locator('input[name="name"]').fill(user.name);
	await page.locator('input[name="email"]').fill(user.email);
	await page.locator('input[name="password"]').fill(user.password);

	await page.getByRole("button", { name: /create.*account/i }).click();

	// Verify redirect to dashboard
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
	await expect(page.getByText(user.name)).toBeVisible();
}

export async function signInUser(page: Page, user: TestUser) {
	await page.goto("/login");

	const signInTab = page.getByRole("button", { name: "Sign In" });
	if (await signInTab.isVisible()) {
		await signInTab.click();
	}

	await page.locator('input[name="email"]').fill(user.email);
	await page.locator('input[name="password"]').fill(user.password);

	await page.getByRole("button", { name: /sign in/i }).click();

	// Verify redirect to dashboard
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
}

export async function createBoardFromDashboard(
	page: Page,
	title: string,
	description?: string
) {
	// Look for New Board or Create Board button
	const newBoardBtn = page.getByRole("button", { name: /new board/i });
	if (await newBoardBtn.isVisible()) {
		await newBoardBtn.click();
	} else {
		await page.getByRole("button", { name: /create board/i }).click();
	}

	await page.locator('input[placeholder*="Sprint 24"]').fill(title);
	if (description) {
		await page.locator('input[placeholder*="Daily standup"]').fill(description);
	}

	await page.getByRole("button", { name: "Create Board" }).click();

	// Verify navigation to board page
	await expect(page).toHaveURL(/\/boards\/.+/, { timeout: 15000 });
	await expect(page.getByRole("heading", { name: title })).toBeVisible();
}
