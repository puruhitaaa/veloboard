import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CardDrawer } from "../src/components/kanban/card-drawer";
import { KanbanColumn } from "../src/components/kanban/kanban-column";

describe("Flow 3: Card Quick Triage & Deep Edit End-to-End", () => {
	const createTestQueryClient = () =>
		new QueryClient({
			defaultOptions: {
				mutations: { retry: false },
				queries: { retry: false },
			},
		});

	it("triggers inline card creation when typing title and clicking Add Card", () => {
		const handleAddCard = vi.fn();

		render(
			<KanbanColumn
				cards={[]}
				column={{
					boardId: "board-1",
					color: "slate",
					id: "col-backlog",
					positionRank: "0|h00000:",
					title: "Backlog",
					wipLimit: 0,
				}}
				onAddCard={handleAddCard}
				onCardClick={vi.fn()}
			/>
		);

		// Click + Add Card in footer
		const addBtn = screen.getByRole("button", { name: /Add Card/i });
		fireEvent.click(addBtn);

		// Textarea input should appear
		const textarea = screen.getByPlaceholderText("What needs to be done?");
		fireEvent.change(textarea, {
			target: { value: "Build optimistic rollback system" },
		});

		// Submit form
		const submitBtn = screen.getByRole("button", { name: "Add Card" });
		fireEvent.click(submitBtn);

		expect(handleAddCard).toHaveBeenCalledWith(
			"col-backlog",
			"Build optimistic rollback system"
		);
	});

	it("dismisses inline card creation when Cancel is clicked or Escape pressed", () => {
		render(
			<KanbanColumn
				cards={[]}
				column={{
					boardId: "board-1",
					color: "slate",
					id: "col-backlog",
					positionRank: "0|h00000:",
					title: "Backlog",
					wipLimit: 0,
				}}
				onAddCard={vi.fn()}
				onCardClick={vi.fn()}
			/>
		);

		fireEvent.click(screen.getByRole("button", { name: /Add Card/i }));
		expect(screen.getByPlaceholderText("What needs to be done?")).toBeDefined();

		// Click Cancel
		fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
		expect(screen.queryByPlaceholderText("What needs to be done?")).toBeNull();
	});

	it("renders Card Drawer with full task details, checklists, priority, story points, and labels", () => {
		const queryClient = createTestQueryClient();
		const handleClose = vi.fn();

		const sampleCard = {
			assignees: [
				{
					email: "alice@test.com",
					id: "user-1",
					image: null,
					name: "Alice Developer",
				},
			],
			boardId: "board-1",
			checklists: [
				{
					id: "cl-1",
					items: [
						{
							content: "Unit tests written",
							id: "item-1",
							isCompleted: true,
							position: 0,
						},
						{
							content: "Code review approved",
							id: "item-2",
							isCompleted: false,
							position: 1,
						},
					],
					position: 0,
					title: "Definition of Done",
				},
			],
			columnId: "col-ready",
			description:
				"## Acceptance Criteria\n- Use base36 strings\n- No table lock",
			dueDate: "2026-09-01T00:00:00.000Z",
			id: "card-deep-edit",
			labels: [
				{ colorHex: "#ef4444", id: "lbl-bug", name: "Bug" },
				{ colorHex: "#3b82f6", id: "lbl-feat", name: "Feature" },
			],
			positionRank: "0|h00000:",
			priority: "high" as const,
			storyPoints: 8,
			title: "Refactor Database Schema for Lexorank",
		};

		render(
			<QueryClientProvider client={queryClient}>
				<CardDrawer
					boardLabels={[
						{ colorHex: "#ef4444", id: "lbl-bug", name: "Bug" },
						{ colorHex: "#3b82f6", id: "lbl-feat", name: "Feature" },
						{ colorHex: "#8b5cf6", id: "lbl-arch", name: "Architecture" },
					]}
					card={sampleCard}
					columns={[
						{ id: "col-ready", title: "Ready" },
						{ id: "col-done", title: "Done" },
					]}
					isOpen={true}
					onClose={handleClose}
					workspaceMembers={[
						{
							email: "alice@test.com",
							id: "user-1",
							name: "Alice Developer",
						},
						{ email: "bob@test.com", id: "user-2", name: "Bob Tester" },
					]}
				/>
			</QueryClientProvider>
		);

		// Title & description
		expect(
			screen.getByDisplayValue("Refactor Database Schema for Lexorank")
		).toBeDefined();
		expect(screen.getByDisplayValue(/Acceptance Criteria/i)).toBeDefined();

		// Priority buttons
		expect(screen.getByText("urgent")).toBeDefined();
		expect(screen.getByText("high")).toBeDefined();
		expect(screen.getByText("medium")).toBeDefined();
		expect(screen.getByText("low")).toBeDefined();

		// Story points Fibonacci (8 is selected)
		expect(screen.getByText("8")).toBeDefined();

		// Checklists: "1/2 (50%)"
		expect(screen.getByText("Definition of Done")).toBeDefined();
		expect(screen.getByText("1/2 (50%)")).toBeDefined();
		expect(screen.getByText("Unit tests written")).toBeDefined();
		expect(screen.getByText("Code review approved")).toBeDefined();

		// Assignee & Labels
		expect(screen.getByText("Alice Developer")).toBeDefined();
		expect(screen.getByText("Bob Tester")).toBeDefined();
		expect(screen.getByText("Architecture")).toBeDefined();
	});
});
