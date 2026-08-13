import { Search, X } from "lucide-react";
import type React from "react";

export interface FilterCriteria {
	assigneeIds: string[];
	labelIds: string[];
	priorities: string[];
	search: string;
}

interface AgileFiltersProps {
	boardLabels?: Array<{
		id: string;
		name: string;
		colorHex: string;
	}>;
	currentUserId?: string;
	filters: FilterCriteria;
	onChange: (filters: FilterCriteria) => void;
	searchRef?: React.RefObject<HTMLInputElement | null>;
	workspaceMembers?: Array<{
		id: string;
		name: string;
		email: string;
		image?: string | null;
	}>;
}

export function AgileFilters({
	filters,
	onChange,
	currentUserId,
	workspaceMembers = [],
	boardLabels = [],
	searchRef,
}: AgileFiltersProps) {
	const handleSearchChange = (val: string) => {
		onChange({ ...filters, search: val });
	};

	const togglePriority = (p: string) => {
		const current = filters.priorities;
		const next = current.includes(p)
			? current.filter((x) => x !== p)
			: [...current, p];
		onChange({ ...filters, priorities: next });
	};

	const toggleAssignee = (uid: string) => {
		const current = filters.assigneeIds;
		const next = current.includes(uid)
			? current.filter((x) => x !== uid)
			: [...current, uid];
		onChange({ ...filters, assigneeIds: next });
	};

	const toggleLabel = (lid: string) => {
		const current = filters.labelIds;
		const next = current.includes(lid)
			? current.filter((x) => x !== lid)
			: [...current, lid];
		onChange({ ...filters, labelIds: next });
	};

	const clearAll = () => {
		onChange({
			assigneeIds: [],
			labelIds: [],
			priorities: [],
			search: "",
		});
	};

	const hasActiveFilters =
		!!filters.search ||
		filters.priorities.length > 0 ||
		filters.assigneeIds.length > 0 ||
		filters.labelIds.length > 0;

	return (
		<div className="flex flex-wrap items-center gap-3 border-hairline border-b bg-surface px-6 py-3 text-xs">
			{/* Search Input (Hotkey /) */}
			<div className="relative min-w-[220px] flex-1 sm:max-w-xs">
				<Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-steel" />
				<input
					className="h-8 w-full rounded-full border border-hairline-strong bg-canvas pr-3 pl-8 text-ink text-xs placeholder:text-slate focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
					onChange={(e) => handleSearchChange(e.target.value)}
					placeholder="Search cards... (Press / to focus)"
					ref={searchRef as any}
					type="text"
					value={filters.search}
				/>
				{filters.search && (
					<button
						className="absolute top-1/2 right-2.5 -translate-y-1/2 text-steel hover:text-ink"
						onClick={() => handleSearchChange("")}
						type="button"
					>
						<X className="size-3" />
					</button>
				)}
			</div>

			<div className="hidden h-4 w-px bg-hairline-strong sm:block" />

			{/* Assignee Filters */}
			<div className="flex items-center gap-1">
				{currentUserId && (
					<button
						className={`rounded-full px-2.5 py-1 font-semibold text-xs transition-all ${
							filters.assigneeIds.includes(currentUserId)
								? "bg-primary text-white shadow-xs"
								: "border border-hairline bg-canvas text-charcoal hover:bg-surface"
						}`}
						onClick={() => toggleAssignee(currentUserId)}
						type="button"
					>
						Assigned to Me
					</button>
				)}
				{workspaceMembers
					.filter((m) => m.id !== currentUserId)
					.slice(0, 3)
					.map((m) => (
						<button
							className={`rounded-full px-2.5 py-1 font-medium text-xs transition-all ${
								filters.assigneeIds.includes(m.id)
									? "bg-primary text-white shadow-xs"
									: "border border-hairline bg-canvas text-slate hover:bg-surface"
							}`}
							key={m.id}
							onClick={() => toggleAssignee(m.id)}
							type="button"
						>
							{m.name.split(" ")[0]}
						</button>
					))}
			</div>

			<div className="hidden h-4 w-px bg-hairline-strong sm:block" />

			{/* Priority Filters */}
			<div className="flex items-center gap-1">
				{(["urgent", "high", "medium", "low"] as const).map((p) => {
					const isActive = filters.priorities.includes(p);
					return (
						<button
							className={`rounded-full px-2.5 py-1 font-semibold text-xs capitalize transition-all ${
								isActive
									? "bg-primary text-white shadow-xs"
									: "border border-hairline bg-canvas text-charcoal hover:bg-surface"
							}`}
							key={p}
							onClick={() => togglePriority(p)}
							type="button"
						>
							{p}
						</button>
					);
				})}
			</div>

			<div className="hidden h-4 w-px bg-hairline-strong sm:block" />

			{/* Labels Filter Chips */}
			<div className="flex items-center gap-1">
				{boardLabels.slice(0, 4).map((lbl) => {
					const isActive = filters.labelIds.includes(lbl.id);
					return (
						<button
							className={`rounded-full border px-2.5 py-1 font-semibold text-xs transition-all ${
								isActive
									? "ring-1"
									: "border-hairline bg-canvas text-slate hover:bg-surface"
							}`}
							key={lbl.id}
							onClick={() => toggleLabel(lbl.id)}
							style={{
								backgroundColor: isActive ? `${lbl.colorHex}25` : undefined,
								borderColor: isActive ? lbl.colorHex : undefined,
								color: isActive ? lbl.colorHex : undefined,
							}}
							type="button"
						>
							{lbl.name}
						</button>
					);
				})}
			</div>

			{/* Clear All Filters */}
			{hasActiveFilters && (
				<button
					className="ml-auto font-semibold text-rose-600 text-xs hover:underline"
					onClick={clearAll}
					type="button"
				>
					Clear filters
				</button>
			)}
		</div>
	);
}
