import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	Dialog,
	DialogBackdrop,
	DialogPopup,
	DialogPortal,
} from "@veloboard/ui/components/dialog";
import {
	ArrowRight,
	Briefcase,
	Home,
	Kanban,
	LayoutDashboard,
	LogOut,
	Plus,
	Search,
	Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";

interface QuickJumpDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

interface CommandItem {
	category: string;
	description?: string;
	icon: React.ComponentType<{ className?: string }>;
	id: string;
	keywords?: string[];
	onSelect: () => void;
	title: string;
}

export function QuickJumpDialog({
	isOpen,
	onOpenChange,
}: QuickJumpDialogProps) {
	const navigate = useNavigate();
	const [query, setQuery] = useState("");
	const [selectedIndex, setSelectedIndex] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);

	const { data: session } = authClient.useSession();

	// Fetch workspaces if logged in
	const workspacesQuery = useQuery({
		...orpc.workspaces.list.queryOptions(),
		enabled: isOpen && Boolean(session?.user),
	});

	const firstWorkspaceId = workspacesQuery.data?.[0]?.id;

	// Fetch boards in first workspace
	const boardsQuery = useQuery({
		...orpc.boards.list.queryOptions({
			input: { workspaceId: firstWorkspaceId || "" },
		}),
		enabled: isOpen && Boolean(firstWorkspaceId),
	});

	const handleNavigate = useCallback(
		(to: string, params?: Record<string, string>) => {
			onOpenChange(false);
			if (params?.boardId) {
				navigate({
					params: { boardId: params.boardId },
					to: "/boards/$boardId",
				});
			} else {
				navigate({ to });
			}
		},
		[navigate, onOpenChange]
	);

	const handleSignOut = useCallback(() => {
		onOpenChange(false);
		authClient.signOut({
			fetchOptions: {
				onSuccess: () => {
					navigate({ to: "/" });
				},
			},
		});
	}, [navigate, onOpenChange]);

	// Build searchable command items
	const items: CommandItem[] = useMemo(() => {
		const list: CommandItem[] = [];

		// Navigation items
		list.push(
			{
				category: "Navigation",
				description: "Go to landing page",
				icon: Home,
				id: "nav-home",
				keywords: ["index", "landing", "main"],
				onSelect: () => handleNavigate("/"),
				title: "Home",
			},
			{
				category: "Navigation",
				description: "View agile workspaces & boards",
				icon: LayoutDashboard,
				id: "nav-dashboard",
				keywords: ["boards", "workspace", "projects"],
				onSelect: () => handleNavigate("/dashboard"),
				title: "Dashboard",
			}
		);

		// Boards
		if (boardsQuery.data && boardsQuery.data.length > 0) {
			for (const b of boardsQuery.data) {
				list.push({
					category: "Kanban Boards",
					description: b.description || "Active sprint board",
					icon: Kanban,
					id: `board-${b.id}`,
					keywords: ["board", "kanban", "sprint", "tickets"],
					onSelect: () => handleNavigate("/boards/$boardId", { boardId: b.id }),
					title: b.title,
				});
			}
		}

		// Workspaces
		if (workspacesQuery.data && workspacesQuery.data.length > 0) {
			for (const ws of workspacesQuery.data) {
				list.push({
					category: "Workspaces",
					description: `Slug: ${ws.slug}`,
					icon: Briefcase,
					id: `ws-${ws.id}`,
					keywords: ["workspace", "team", "organization"],
					onSelect: () => handleNavigate("/dashboard"),
					title: ws.name,
				});
			}
		}

		// Quick Actions
		if (session?.user) {
			list.push(
				{
					category: "Quick Actions",
					description: "Create a sprint or kanban board",
					icon: Plus,
					id: "action-new-board",
					keywords: ["create", "add", "new", "board"],
					onSelect: () => handleNavigate("/dashboard"),
					title: "Create New Board",
				},
				{
					category: "Account",
					description: `Signed in as ${session.user.email}`,
					icon: LogOut,
					id: "action-sign-out",
					keywords: ["logout", "exit", "disconnect"],
					onSelect: handleSignOut,
					title: "Sign Out",
				}
			);
		}

		return list;
	}, [
		boardsQuery.data,
		handleNavigate,
		handleSignOut,
		session?.user,
		workspacesQuery.data,
	]);

	// Filter items by search query
	const filteredItems = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) {
			return items;
		}

		return items.filter((item) => {
			const matchTitle = item.title.toLowerCase().includes(q);
			const matchDesc = item.description?.toLowerCase().includes(q);
			const matchKeywords = item.keywords?.some((k) => k.includes(q));
			return matchTitle || matchDesc || matchKeywords;
		});
	}, [items, query]);

	// Focus input on open
	useEffect(() => {
		if (isOpen) {
			setQuery("");
			setSelectedIndex(0);
			setTimeout(() => {
				inputRef.current?.focus();
			}, 50);
		}
	}, [isOpen]);

	// Keyboard navigation in list
	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLInputElement>) => {
			if (e.key === "ArrowDown") {
				e.preventDefault();
				setSelectedIndex((prev) =>
					prev < filteredItems.length - 1 ? prev + 1 : 0
				);
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				setSelectedIndex((prev) =>
					prev > 0 ? prev - 1 : filteredItems.length - 1
				);
			} else if (e.key === "Enter") {
				e.preventDefault();
				const selected = filteredItems[selectedIndex];
				if (selected) {
					selected.onSelect();
				}
			}
		},
		[filteredItems, selectedIndex]
	);

	const handleQueryChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setQuery(e.target.value);
			setSelectedIndex(0);
		},
		[]
	);

	// Group filtered items by category
	const groupedItems = useMemo(() => {
		const groups: Record<
			string,
			{ item: CommandItem; originalIndex: number }[]
		> = {};
		filteredItems.forEach((it, i) => {
			if (!groups[it.category]) {
				groups[it.category] = [];
			}
			groups[it.category]?.push({ item: it, originalIndex: i });
		});
		return groups;
	}, [filteredItems]);

	if (!isOpen) {
		return null;
	}

	return (
		<Dialog onOpenChange={onOpenChange} open={isOpen}>
			<DialogPortal>
				<DialogBackdrop />
				<DialogPopup
					className="max-w-xl overflow-hidden rounded-2xl border border-hairline bg-canvas p-0 shadow-elevation-4"
					showCloseButton={false}
				>
					{/* Search input header */}
					<div className="flex items-center border-hairline-soft border-b px-4 py-3">
						<Search className="mr-3 size-5 shrink-0 text-steel" />
						<input
							className="w-full bg-transparent font-medium text-ink text-sm placeholder:text-steel focus:outline-none"
							onChange={handleQueryChange}
							onKeyDown={handleKeyDown}
							placeholder="Type a board name, view, or command..."
							ref={inputRef}
							value={query}
						/>
						<kbd className="shrink-0 rounded-md border border-hairline bg-surface-soft px-2 py-0.5 font-mono text-[11px] text-slate">
							ESC
						</kbd>
					</div>

					{/* Command list content */}
					<div className="max-h-[340px] overflow-y-auto p-2" ref={listRef}>
						{filteredItems.length === 0 ? (
							<div className="py-10 text-center text-slate text-sm">
								<Sparkles className="mx-auto mb-2 size-6 text-steel opacity-60" />
								<p className="font-medium text-charcoal">No results found</p>
								<p className="mt-1 text-slate text-xs">
									Try searching for "Dashboard", "Sprint", or "Home"
								</p>
							</div>
						) : (
							Object.entries(groupedItems).map(([category, entries]) => (
								<div className="mb-2 last:mb-0" key={category}>
									<div className="px-3 py-1.5 font-semibold text-[11px] text-slate uppercase tracking-wider">
										{category}
									</div>
									<div className="space-y-0.5">
										{entries.map(({ item, originalIndex }) => {
											const isSelected = originalIndex === selectedIndex;
											const Icon = item.icon;
											return (
												<button
													className={`group flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
														isSelected
															? "bg-surface font-medium text-ink shadow-xs"
															: "text-charcoal hover:bg-surface-soft hover:text-ink"
													}`}
													key={item.id}
													onClick={item.onSelect}
													type="button"
												>
													<div className="flex min-w-0 items-center gap-3">
														<div
															className={`flex size-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
																isSelected
																	? "border-brand-yellow/60 bg-brand-yellow/20 text-yellow-dark"
																	: "border-hairline bg-canvas text-slate"
															}`}
														>
															<Icon className="size-4" />
														</div>
														<div className="truncate">
															<span className="block truncate font-medium text-sm">
																{item.title}
															</span>
															{item.description ? (
																<span className="block truncate text-slate text-xs">
																	{item.description}
																</span>
															) : null}
														</div>
													</div>

													<div className="flex shrink-0 items-center gap-2">
														{isSelected ? (
															<span className="flex items-center gap-1 font-semibold text-brand-blue text-xs">
																Jump <ArrowRight className="size-3" />
															</span>
														) : null}
													</div>
												</button>
											);
										})}
									</div>
								</div>
							))
						)}
					</div>

					{/* Modal Footer helper */}
					<div className="flex items-center justify-between border-hairline-soft border-t bg-surface-soft/60 px-4 py-2 text-[11px] text-slate">
						<div className="flex items-center gap-3">
							<span className="flex items-center gap-1">
								<kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px]">
									↑↓
								</kbd>{" "}
								Navigate
							</span>
							<span className="flex items-center gap-1">
								<kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px]">
									↵
								</kbd>{" "}
								Select
							</span>
							<span className="flex items-center gap-1">
								<kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px]">
									ESC
								</kbd>{" "}
								Close
							</span>
						</div>
						<div className="flex items-center gap-1.5 font-semibold text-charcoal">
							<span className="flex h-4 items-center justify-center rounded bg-brand-yellow px-1 font-bold text-[9px] text-ink-deep">
								VB
							</span>
							<span>Quick Jump</span>
						</div>
					</div>
				</DialogPopup>
			</DialogPortal>
		</Dialog>
	);
}
