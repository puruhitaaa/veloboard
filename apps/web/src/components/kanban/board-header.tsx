import { Link } from "@tanstack/react-router";
import { Avatar } from "@veloboard/ui/components/avatar";
import { Button } from "@veloboard/ui/components/button";
import { ChevronLeft, Filter, Keyboard, Plus, Radio } from "lucide-react";
import type { PresenceUser } from "../../hooks/use-board-socket";

interface BoardHeaderProps {
	activeFiltersCount: number;
	board: {
		id: string;
		title: string;
		description?: string | null;
		workspaceId: string;
	};
	isFiltersOpen: boolean;
	isSocketConnected: boolean;
	onOpenAddColumn: () => void;
	onOpenHotkeys: () => void;
	onToggleFilters: () => void;
	presenceUsers: PresenceUser[];
}

export function BoardHeader({
	board,
	presenceUsers,
	isSocketConnected,
	isFiltersOpen,
	activeFiltersCount,
	onToggleFilters,
	onOpenHotkeys,
	onOpenAddColumn,
}: BoardHeaderProps) {
	return (
		<div className="flex flex-col gap-4 border-hairline border-b bg-canvas px-6 py-4">
			<div className="flex flex-wrap items-center justify-between gap-4">
				{/* Left: Breadcrumbs & Board Title */}
				<div className="flex items-center gap-3">
					<Link
						className="flex items-center gap-1 rounded-full p-1.5 text-slate text-xs transition-colors hover:bg-surface hover:text-ink"
						to="/dashboard"
					>
						<ChevronLeft className="size-4" />
						<span className="font-medium">Dashboard</span>
					</Link>

					<div className="h-4 w-px bg-hairline" />

					<div>
						<div className="flex items-center gap-2">
							<h1 className="font-bold text-ink text-xl tracking-tight">
								{board.title}
							</h1>
							<span
								className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold text-[10px] ${
									isSocketConnected
										? "border border-emerald-200 bg-emerald-100 text-emerald-700"
										: "border border-amber-200 bg-amber-100 text-amber-800"
								}`}
							>
								<Radio
									className={`size-2.5 ${
										isSocketConnected ? "animate-pulse text-emerald-600" : ""
									}`}
								/>
								<span>{isSocketConnected ? "Live Sync" : "Connecting..."}</span>
							</span>
						</div>
						{board.description && (
							<p className="text-slate text-xs">{board.description}</p>
						)}
					</div>
				</div>

				{/* Right: Presence Avatars, Filter toggle, Hotkeys, Add Column */}
				<div className="flex items-center gap-3">
					{/* Live Presence Avatars */}
					<div className="flex items-center gap-2 rounded-full border border-hairline bg-surface-soft px-3 py-1">
						<span className="font-medium text-[11px] text-slate">Viewing:</span>
						<div className="flex -space-x-2 overflow-hidden">
							{presenceUsers.length > 0 ? (
								presenceUsers.map((u) => (
									<div
										className="relative"
										key={u.userId}
										title={`${u.name} (${u.email})${
											u.activeCardId ? " - Editing a card" : ""
										}`}
									>
										<Avatar
											className={`ring-2 ${
												u.activeCardId
													? "ring-amber-400 ring-offset-1"
													: "ring-emerald-400"
											}`}
											fallback={u.name}
											size="xs"
											src={u.image}
										/>
									</div>
								))
							) : (
								<span className="text-[11px] text-stone">Just you</span>
							)}
						</div>
					</div>

					{/* Filters Button */}
					<Button
						className="relative"
						onClick={onToggleFilters}
						size="sm"
						variant={isFiltersOpen ? "primary" : "secondary"}
					>
						<Filter className="size-3.5" />
						<span>Filters</span>
						{activeFiltersCount > 0 && (
							<span className="flex size-4 items-center justify-center rounded-full bg-brand-blue font-bold text-[9px] text-white">
								{activeFiltersCount}
							</span>
						)}
					</Button>

					{/* Keyboard Shortcuts Button */}
					<Button
						onClick={onOpenHotkeys}
						size="sm"
						title="Keyboard shortcuts (?)"
						variant="ghost"
					>
						<Keyboard className="size-4 text-slate" />
					</Button>

					{/* Add Column Button */}
					<Button onClick={onOpenAddColumn} size="sm" variant="primary">
						<Plus className="size-4" />
						<span>New Column</span>
					</Button>
				</div>
			</div>
		</div>
	);
}
