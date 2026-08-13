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
		name: `User ${random.toUpperCase()}`,
		password: "Password123!",
	};
}

export async function signUpUser(page: Page, user: TestUser) {
	await page.goto("/login");
	await page.waitForLoadState("domcontentloaded");

	// Switch to Sign Up mode
	const createAccountBtn = page.getByRole("button", { name: "Create Account" });
	await expect(createAccountBtn).toBeVisible();
	await createAccountBtn.click();

	const createHeading = page.getByRole("heading", { name: "Create an account" });
	try {
		await expect(createHeading).toBeVisible({ timeout: 2000 });
	} catch {
		await page.getByRole("button", { name: "Sign up for free" }).click();
		await expect(createHeading).toBeVisible({ timeout: 5000 });
	}

	await page.locator('input[name="name"]').fill(user.name);
	await page.locator('input[name="email"]').fill(user.email);
	await page.locator('input[name="password"]').fill(user.password);

	await page.getByRole("button", { name: "Create free account" }).click();

	// Verify redirect to dashboard
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
	await expect(
		page.getByRole("heading", { name: new RegExp(`Welcome back, ${user.name}`) })
	).toBeVisible({ timeout: 10000 });
}

export async function signInUser(page: Page, user: TestUser) {
	await page.goto("/login");
	await page.waitForLoadState("domcontentloaded");

	const signInHeading = page.getByRole("heading", { name: "Welcome back" });
	try {
		await expect(signInHeading).toBeVisible({ timeout: 2000 });
	} catch {
		const signInTab = page.getByRole("button", { name: "Sign In" }).first();
		await signInTab.click();
		await expect(signInHeading).toBeVisible({ timeout: 5000 });
	}

	await page.locator('input[name="email"]').fill(user.email);
	await page.locator('input[name="password"]').fill(user.password);

	await page.getByRole("button", { name: "Sign in to VeloBoard" }).click();

	// Verify redirect to dashboard
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
	await expect(
		page.getByRole("heading", { name: new RegExp(`Welcome back, ${user.name}`) })
	).toBeVisible({ timeout: 10000 });
}

export async function createWorkspaceFromDashboard(
	page: Page,
	name = "Engineering",
	slug = `eng-${Date.now()}`
) {
	await page.getByRole("button", { name: /new workspace/i }).click();
	await expect(
		page.getByRole("heading", { name: "Create New Workspace" })
	).toBeVisible();

	await page.locator('input[placeholder*="Engineering Team"]').fill(name);
	await page.locator('input[placeholder="engineering-team"]').fill(slug);
	await page.getByRole("button", { name: "Create Workspace" }).click();

	await expect(page.getByRole("button", { name })).toBeVisible({ timeout: 8000 });
}

export async function createBoardFromDashboard(
	page: Page,
	title: string,
	description?: string
) {
	// If New Board button is disabled, create a workspace first
	const newBoardBtn = page.getByRole("button", { name: /new board/i });
	if (await newBoardBtn.isDisabled()) {
		await createWorkspaceFromDashboard(page, `Team Workspace ${Date.now()}`);
	}

	await newBoardBtn.click();

	await page.locator('input[placeholder*="Sprint 24"]').fill(title);
	if (description) {
		await page.locator('input[placeholder*="Daily standup"]').fill(description);
	}

	await page.getByRole("button", { name: "Create Board" }).click();

	// Verify navigation to board page
	await expect(page).toHaveURL(/\/boards\/.+/, { timeout: 15000 });
	await expect(page.getByRole("heading", { name: title })).toBeVisible({
		timeout: 10000,
	});
}
