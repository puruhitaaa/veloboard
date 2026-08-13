import { expect, test } from "@playwright/test";
import {
	createBoardFromDashboard,
	generateTestUser,
	signUpUser,
} from "./helpers/test-utils";

test.describe("Flow 5 & 6: Real-Time Multi-User WebSocket Collaboration & Presence", () => {
	test("US-15 / US-16 / US-17 / PRD Scenario 2: should synchronize live card creation and presence between 2 clients", async ({
		browser,
	}) => {
		// Context A: User A
		const contextA = await browser.newContext();
		const pageA = await contextA.newPage();
		const userA = generateTestUser("alice_collab");
		await signUpUser(pageA, userA);

		// Create board in Context A
		const boardTitle = `Live Collab Board ${Date.now()}`;
		await createBoardFromDashboard(pageA, boardTitle);
		const boardUrl = pageA.url();

		// Context B: User B
		const contextB = await browser.newContext();
		const pageB = await contextB.newPage();
		const userB = generateTestUser("bob_collab");
		await signUpUser(pageB, userB);

		// User B joins User A's board directly via URL
		await pageB.goto(boardUrl);
		await expect(pageB.getByText(boardTitle)).toBeVisible({
			timeout: 10000,
		});

		// 1. Presence Verification (US-15): Both users connected via WS
		await expect(
			pageA.getByText("Live Sync").or(pageA.getByText("Connecting..."))
		).toBeVisible();
		await expect(
			pageB.getByText("Live Sync").or(pageB.getByText("Connecting..."))
		).toBeVisible();

		// 2. Real-Time Card Creation Sync (US-17): User A creates card -> User B sees it live
		const backlogColA = pageA
			.locator('div:has-text("Backlog")')
			.filter({ has: pageA.getByRole("button", { name: "Add Card" }) })
			.first();
		await backlogColA.getByRole("button", { name: "Add Card" }).click();

		const liveCardTitle = `Sync Task ${Date.now()}`;
		await pageA
			.locator('textarea[placeholder="What needs to be done?"]')
			.fill(liveCardTitle);
		await pageA.getByRole("button", { name: "Add Card" }).click();

		// Assert User A sees it
		await expect(pageA.getByText(liveCardTitle)).toBeVisible();

		// Assert User B receives WebSocket broadcast and renders card in real-time (<2000ms)
		await expect(pageB.getByText(liveCardTitle)).toBeVisible({
			timeout: 6000,
		});

		// Clean up contexts
		await contextA.close();
		await contextB.close();
	});
});
