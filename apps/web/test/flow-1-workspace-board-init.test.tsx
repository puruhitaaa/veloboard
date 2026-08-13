import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// Mock @tanstack/react-router Link for testing outside router context
vi.mock("@tanstack/react-router", () => ({
	Link: ({ children, to, className, ...props }: any) => (
		<a className={className} href={to} {...props}>
			{children}
		</a>
	),
}));

import { BoardHeader } from "../src/components/kanban/board-header";
import { CreateColumnDialog } from "../src/components/kanban/create-column-dialog";
import { EditBoardDialog } from "../src/components/kanban/edit-board-dialog";

describe("Flow 1: Workspace & Board Initialization End-to-End", () => {
	it("renders Board Header with title, active presence avatars, socket status, and action buttons", () => {
		const handleOpenAddColumn = vi.fn();
		const handleOpenEditBoard = vi.fn();
		const handleOpenDeleteBoard = vi.fn();
		const handleOpenHotkeys = vi.fn();
		const handleToggleFilters = vi.fn();

		render(
			<BoardHeader
				activeFiltersCount={2}
				board={{
					description: "Core sprint backlog and delivery tracking",
					id: "board-sprint-24",
					title: "Sprint 24 Board",
					workspaceId: "ws-eng",
				}}
				isFiltersOpen={true}
				isSocketConnected={true}
				onOpenAddColumn={handleOpenAddColumn}
				onOpenDeleteBoard={handleOpenDeleteBoard}
				onOpenEditBoard={handleOpenEditBoard}
				onOpenHotkeys={handleOpenHotkeys}
				onToggleFilters={handleToggleFilters}
				presenceUsers={[
					{
						email: "alice@company.com",
						name: "Alice Engineer",
						userId: "user-1",
					},
					{
						email: "bob@company.com",
						name: "Bob Product",
						userId: "user-2",
					},
				]}
				userRole="owner"
			/>
		);

		// Verify Board Title & Description
		expect(screen.getByText("Sprint 24 Board")).toBeDefined();
		expect(
			screen.getByText("Core sprint backlog and delivery tracking")
		).toBeDefined();

		// Verify Real-Time Presence Section
		expect(screen.getByText("Viewing:")).toBeDefined();

		// Verify Socket Live Badge
		expect(screen.getByText("Live Sync")).toBeDefined();

		// Verify Active Filters Counter
		expect(screen.getByText("2")).toBeDefined();

		// Trigger Add Column ("New Column")
		fireEvent.click(screen.getByText("New Column"));
		expect(handleOpenAddColumn).toHaveBeenCalledTimes(1);

		// Trigger Hotkeys Cheat Sheet
		fireEvent.click(screen.getByTitle("Keyboard shortcuts (?)"));
		expect(handleOpenHotkeys).toHaveBeenCalledTimes(1);
	});

	it("shows Connecting socket badge when WebSocket is disconnected", () => {
		render(
			<BoardHeader
				activeFiltersCount={0}
				board={{
					id: "board-offline",
					title: "Offline Board",
					workspaceId: "ws-1",
				}}
				isFiltersOpen={false}
				isSocketConnected={false}
				onOpenAddColumn={vi.fn()}
				onOpenDeleteBoard={vi.fn()}
				onOpenEditBoard={vi.fn()}
				onOpenHotkeys={vi.fn()}
				onToggleFilters={vi.fn()}
				presenceUsers={[]}
				userRole="member"
			/>
		);

		expect(screen.getByText("Connecting...")).toBeDefined();
		expect(screen.getByText("Just you")).toBeDefined();
	});

	it("handles Add Column dialog submission with color and WIP limit", () => {
		const handleSubmit = vi.fn();
		const handleClose = vi.fn();

		render(
			<CreateColumnDialog
				isOpen={true}
				onClose={handleClose}
				onSubmit={handleSubmit}
			/>
		);

		expect(screen.getByText("Add Workflow Column")).toBeDefined();

		const titleInput = screen.getByPlaceholderText(
			/e.g. QA Verification, Deploy Ready/i
		);
		fireEvent.change(titleInput, { target: { value: "QA Testing" } });

		const wipInput = document.body.querySelector(
			'input[type="number"]'
		) as HTMLInputElement;
		expect(wipInput).not.toBeNull();
		fireEvent.change(wipInput, { target: { value: "4" } });

		// Click on purple color button
		const colorButtons = document.body.querySelectorAll(
			".rounded-full.bg-purple-500"
		);
		if (colorButtons.length > 0) {
			fireEvent.click(colorButtons[0]);
		}

		// Submit form
		fireEvent.click(screen.getByRole("button", { name: /Create Column/i }));

		expect(handleSubmit).toHaveBeenCalledWith(
			expect.objectContaining({
				title: "QA Testing",
				wipLimit: 4,
			})
		);
	});

	it("handles Edit Board details dialog submission", () => {
		const handleSubmit = vi.fn();
		const handleClose = vi.fn();

		render(
			<EditBoardDialog
				board={{
					description: "Old description",
					id: "board-1",
					title: "Original Board Name",
				}}
				isOpen={true}
				onClose={handleClose}
				onSubmit={handleSubmit}
			/>
		);

		expect(screen.getByText("Edit Board Details")).toBeDefined();

		const titleInput = screen.getByDisplayValue("Original Board Name");
		fireEvent.change(titleInput, { target: { value: "Renamed Sprint Board" } });

		const descInput = screen.getByDisplayValue("Old description");
		fireEvent.change(descInput, {
			target: { value: "Updated sprint description" },
		});

		fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

		expect(handleSubmit).toHaveBeenCalledWith({
			description: "Updated sprint description",
			title: "Renamed Sprint Board",
		});
	});
});
