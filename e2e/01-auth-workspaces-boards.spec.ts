import { expect, test } from "@playwright/test";
import {
	createBoardFromDashboard,
	generateTestUser,
	signInUser,
	signUpUser,
} from "./helpers/test-utils";

test.describe("Flow 1: Authentication, Workspaces & Boards Management", () => {
	test("US-01 / Flow 1: should register a new account and access dashboard", async ({
		page,
	}) => {
		const user = generateTestUser("auth_test");
		await signUpUser(page, user);

		// Assert landing on dashboard and welcoming the user
		await expect(page).toHaveURL(/\/dashboard/);
		await expect(page.getByText(`Welcome back, ${user.name}`)).toBeVisible();
		await expect(
			page.getByRole("heading", { name: "Active Kanban Boards" })
		).toBeVisible();
	});

	test("US-01: should sign out and sign back in", async ({ page }) => {
		const user = generateTestUser("signin_test");
		await signUpUser(page, user);

		// Click User Menu and Sign Out
		await page.locator("header").getByRole("button").last().click();
		await page.getByRole("menuitem", { name: /sign out/i }).click();

		// Assert redirected to home / login
		await expect(page).toHaveURL("/");
		await expect(
			page.getByRole("link", { name: /sign in/i }).first()
		).toBeVisible();

		// Sign back in
		await signInUser(page, user);
		await expect(page).toHaveURL(/\/dashboard/);
		await expect(page.getByText(`Welcome back, ${user.name}`)).toBeVisible();
	});

	test("US-01: should create a new custom workspace and switch workspaces", async ({
		page,
	}) => {
		const user = generateTestUser("ws_test");
		await signUpUser(page, user);

		// Open New Workspace Dialog
		await page.getByRole("button", { name: /new workspace/i }).click();
		await expect(
			page.getByRole("heading", { name: "Create New Workspace" })
		).toBeVisible();

		const wsName = `Engineering ${Date.now()}`;
		await page.locator('input[placeholder*="Engineering Team"]').fill(wsName);
		await page.getByRole("button", { name: "Create Workspace" }).click();

		// Verify new workspace button is visible and active
		await expect(page.getByRole("button", { name: wsName })).toBeVisible();
	});

	test("US-02: should open invite teammate dialog and send invite", async ({
		page,
	}) => {
		const user = generateTestUser("invite_test");
		await signUpUser(page, user);

		// Click Invite Teammate
		await page.getByRole("button", { name: /invite teammate/i }).click();
		await expect(
			page.getByRole("heading", { name: /invite teammate to workspace/i })
		).toBeVisible();

		await page
			.locator('input[placeholder="teammate@company.com"]')
			.fill("teammate@veloboard.test");
		await page.getByRole("button", { name: "admin" }).click();
		await page.getByRole("button", { name: "Send Invite" }).click();

		// Toast appears or dialog closes
		await expect(
			page.getByRole("heading", { name: /invite teammate to workspace/i })
		).not.toBeVisible();
	});

	test("US-03 / Flow 1: should create a new board and navigate to board canvas", async ({
		page,
	}) => {
		const user = generateTestUser("board_create_test");
		await signUpUser(page, user);

		const boardTitle = `Sprint 24 - ${Date.now()}`;
		await createBoardFromDashboard(
			page,
			boardTitle,
			"Daily agile development board"
		);

		// Assert board canvas is loaded with default columns
		await expect(page).toHaveURL(/\/boards\/.+/);
		await expect(page.getByText(boardTitle)).toBeVisible();
		await expect(page.getByText("Backlog")).toBeVisible();
		await expect(page.getByText("In Progress")).toBeVisible();
		await expect(page.getByText("Done")).toBeVisible();
	});
});
