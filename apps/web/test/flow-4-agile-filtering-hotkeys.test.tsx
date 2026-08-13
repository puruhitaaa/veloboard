import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
	AgileFilters,
	type FilterCriteria,
} from "../src/components/kanban/agile-filters";
import { HotkeysDialog } from "../src/components/kanban/hotkeys-dialog";

describe("Flow 4: Agile Filtering, Search & Keyboard Shortcuts End-to-End", () => {
	it("updates search filter on input change and clears on X button click", () => {
		const handleChange = vi.fn();
		const filters: FilterCriteria = {
			assigneeIds: [],
			labelIds: [],
			priorities: [],
			search: "websocket",
		};

		render(
			<AgileFilters
				boardLabels={[]}
				filters={filters}
				onChange={handleChange}
				workspaceMembers={[]}
			/>
		);

		const input = screen.getByDisplayValue("websocket");
		expect(input).toBeDefined();

		// Type new query
		fireEvent.change(input, { target: { value: "lexorank" } });
		expect(handleChange).toHaveBeenCalledWith(
			expect.objectContaining({ search: "lexorank" })
		);

		// Click Clear search button
		const clearSearchBtn = screen.getByRole("button", { name: "" }); // icon button inside search
		fireEvent.click(clearSearchBtn);
		expect(handleChange).toHaveBeenCalledWith(
			expect.objectContaining({ search: "" })
		);
	});

	it("filters by priority, assignee, and labels", () => {
		const handleChange = vi.fn();
		const filters: FilterCriteria = {
			assigneeIds: ["user-1"],
			labelIds: [],
			priorities: ["urgent", "high"],
			search: "",
		};

		render(
			<AgileFilters
				boardLabels={[
					{ colorHex: "#ef4444", id: "lbl-bug", name: "Bug" },
					{ colorHex: "#3b82f6", id: "lbl-feat", name: "Feature" },
				]}
				currentUserId="user-1"
				filters={filters}
				onChange={handleChange}
				workspaceMembers={[
					{ email: "alice@test.com", id: "user-1", name: "Alice Engineer" },
					{ email: "bob@test.com", id: "user-2", name: "Bob Designer" },
				]}
			/>
		);

		// "Assigned to Me" should be active
		expect(screen.getByText("Assigned to Me")).toBeDefined();

		// Click label "Bug" to toggle label filter
		fireEvent.click(screen.getByText("Bug"));
		expect(handleChange).toHaveBeenCalledWith(
			expect.objectContaining({ labelIds: ["lbl-bug"] })
		);

		// Click "Clear filters" action
		expect(screen.getByText("Clear filters")).toBeDefined();
		fireEvent.click(screen.getByText("Clear filters"));
		expect(handleChange).toHaveBeenCalledWith({
			assigneeIds: [],
			labelIds: [],
			priorities: [],
			search: "",
		});
	});

	it("renders Hotkeys Dialog with all agile shortcuts", () => {
		const handleClose = vi.fn();
		render(<HotkeysDialog isOpen={true} onClose={handleClose} />);

		expect(screen.getByText("Keyboard Shortcuts")).toBeDefined();
		expect(
			screen.getByText("Quickly create a new card in first column")
		).toBeDefined();
		expect(screen.getByText("Assign currently open card to me")).toBeDefined();
		expect(screen.getByText("Focus agile search and filter bar")).toBeDefined();
		expect(
			screen.getByText("Close modal / card drawer / dismiss input")
		).toBeDefined();
		expect(
			screen.getByText("Open this keyboard shortcuts cheat sheet")
		).toBeDefined();
	});
});
