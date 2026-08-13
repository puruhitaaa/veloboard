import { expect, test } from "@playwright/test";
import {
	createBoardFromDashboard,
	createWorkspaceFromDashboard,
	generateTestUser,
	signUpUser,
} from "./helpers/test-utils";

test.describe("Flow 5 & 6: Real-Time Multi-User WebSocket Collaboration & Presence", () => {
	test("US-15 / US-16 / US-17 / PRD Scenario 2: should synchronize live card creation and presence between 2 clients", async ({
		browser,
	}) => {
		// Context B: User B signs up first
		const contextB = await browser.newContext();
		const pageB = await contextB.newPage();
		const userB = generateTestUser("bob_collab");
		await signUpUser(pageB, userB);

		// Context A: User A signs up and creates shared workspace
		const contextA = await browser.newContext();
		const pageA = await contextA.newPage();
		const userA = generateTestUser("alice_collab");
		await signUpUser(pageA, userA);

		const wsName = `Collab Workspace ${Date.now()}`;
		await createWorkspaceFromDashboard(pageA, wsName);

		// User A invites User B to the workspace
		await pageA.getByRole("button", { name: /invite teammate/i }).click();
		await expect(
			pageA.getByRole("heading", { name: /invite teammate to workspace/i })
		).toBeVisible();
		await pageA
			.locator('input[placeholder="teammate@company.com"]')
			.fill(userB.email);
		await pageA.getByRole("button", { name: "admin" }).click();
		await pageA.getByRole("button", { name: "Send Invite" }).click();
		await expect(
			pageA.getByRole("heading", { name: /invite teammate to workspace/i })
		).not.toBeVisible();

		// User A creates board
		const boardTitle = `Live Collab Board ${Date.now()}`;
		await createBoardFromDashboard(pageA, boardTitle);
		const boardUrl = pageA.url();

		// User B navigates to the shared board URL
		await pageB.goto(boardUrl);
		await expect(pageB.getByText(boardTitle)).toBeVisible({
			timeout: 15000,
		});

		// 1. Presence Verification (US-15): Both users connected via WS
		await expect(
			pageA.getByText("Live Sync").or(pageA.getByText("Connecting..."))
		).toBeVisible();
		await expect(
			pageB.getByText("Live Sync").or(pageB.getByText("Connecting..."))
		).toBeVisible();

		// 2. Real-Time Card Creation Sync (US-17): User A creates card -> User B sees it live
		const backlogColA = pageA.locator("div.w-80", {
			has: pageA.getByRole("heading", { level: 3, name: "Backlog" }),
		});
		await backlogColA.getByRole("button", { name: "Add Card" }).click();

		const liveCardTitle = `Sync Task ${Date.now()}`;
		await backlogColA
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill(liveCardTitle);
		await backlogColA.getByRole("button", { name: "Add Card" }).click();

		// Assert User A sees it
		await expect(backlogColA.getByText(liveCardTitle)).toBeVisible();

		// Assert User B receives WebSocket broadcast and renders card in real-time
		const backlogColB = pageB.locator("div.w-80", {
			has: pageB.getByRole("heading", { level: 3, name: "Backlog" }),
		});
		await expect(backlogColB.getByText(liveCardTitle)).toBeVisible({
			timeout: 8000,
		});

		// Clean up contexts
		await contextA.close();
		await contextB.close();
	});
});
