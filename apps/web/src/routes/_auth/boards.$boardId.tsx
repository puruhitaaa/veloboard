import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogPopup,
	AlertDialogTitle,
} from "@veloboard/ui/components/alert-dialog";
import { Button } from "@veloboard/ui/components/button";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
	AgileFilters,
	type FilterCriteria,
} from "../../components/kanban/agile-filters";
import { BoardHeader } from "../../components/kanban/board-header";
import { CreateColumnDialog } from "../../components/kanban/create-column-dialog";
import { EditBoardDialog } from "../../components/kanban/edit-board-dialog";
import { HotkeysDialog } from "../../components/kanban/hotkeys-dialog";
import { KanbanBoard } from "../../components/kanban/kanban-board";
import { useBoardSocket } from "../../hooks/use-board-socket";
import { orpc } from "../../utils/orpc";

export const Route = createFileRoute("/_auth/boards/$boardId")({
	component: BoardRouteComponent,
});

function BoardRouteComponent() {
	const { boardId } = Route.useParams();
	const { session } = Route.useRouteContext();
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	const searchInputRef = useRef<HTMLInputElement>(null);

	// Board Data Query
	const boardQuery = useQuery(
		orpc.boards.getById.queryOptions({
			input: { id: boardId },
		})
	);

	// WebSocket Real-Time Channel
	const {
		isConnected: isSocketConnected,
		presenceUsers,
		broadcastEditCard,
		broadcastEvent,
	} = useBoardSocket({
		boardId,
		user: session?.data?.user,
	});

	// Agile Filters State
	const [isFiltersOpen, setIsFiltersOpen] = useState(true);
	const [filters, setFilters] = useState<FilterCriteria>({
		assigneeIds: [],
		labelIds: [],
		priorities: [],
		search: "",
	});

	// Dialogs
	const [isHotkeysOpen, setIsHotkeysOpen] = useState(false);
	const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
	const [isEditBoardOpen, setIsEditBoardOpen] = useState(false);
	const [isDeleteBoardOpen, setIsDeleteBoardOpen] = useState(false);
	const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

	// Mutations
	const createColumnMutation = useMutation({
		...orpc.columns.create.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to create column");
		},
		onSuccess: (newCol) => {
			toast.success("Column added");
			queryClient.invalidateQueries({
				queryKey: orpc.boards.getById.queryOptions({ input: { id: boardId } })
					.queryKey,
			});
			broadcastEvent({
				boardId,
				column: newCol,
				type: "COLUMN_CREATED",
			});
		},
	});

	const updateBoardMutation = useMutation({
		...orpc.boards.update.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to update board");
		},
		onSuccess: () => {
			toast.success("Board updated");
			queryClient.invalidateQueries({
				queryKey: orpc.boards.getById.queryOptions({ input: { id: boardId } })
					.queryKey,
			});
			broadcastEvent({
				boardId,
				type: "BOARD_UPDATED",
			});
			setIsEditBoardOpen(false);
		},
	});

	const deleteBoardMutation = useMutation({
		...orpc.boards.delete.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to delete board");
		},
		onSuccess: () => {
			toast.success("Board deleted");
			queryClient.invalidateQueries({
				queryKey: orpc.boards.list.queryOptions({
					input: { workspaceId: boardQuery.data?.workspaceId || "" },
				}).queryKey,
			});
			navigate({ to: "/dashboard" });
		},
	});

	// Global Hotkeys Listener
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			const activeTag = document.activeElement?.tagName.toLowerCase();
			if (["input", "textarea"].includes(activeTag || "")) {
				if (e.key === "Escape") {
					(document.activeElement as HTMLElement)?.blur();
				}
				return;
			}

			if (e.key === "/" && !e.ctrlKey && !e.metaKey) {
				e.preventDefault();
				setIsFiltersOpen(true);
				setTimeout(() => searchInputRef.current?.focus(), 50);
			} else if (e.key === "?") {
				e.preventDefault();
				setIsHotkeysOpen((prev) => !prev);
			} else if (e.key === "Escape") {
				setIsHotkeysOpen(false);
				setIsAddColumnOpen(false);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	if (boardQuery.isLoading) {
		return (
			<div className="flex h-[80vh] flex-col items-center justify-center gap-3">
				<Loader2 className="size-8 animate-spin text-brand-blue" />
				<p className="font-medium text-slate text-sm">
					Loading Kanban board...
				</p>
			</div>
		);
	}

	if (boardQuery.isError || !boardQuery.data) {
		return (
			<div className="mx-auto mt-20 max-w-md rounded-2xl border border-rose-200 bg-rose-50/50 p-8 text-center shadow-elevation-1">
				<AlertCircle className="mx-auto mb-3 size-10 text-rose-600" />
				<h2 className="font-bold text-ink text-lg">Board Not Found</h2>
				<p className="mt-1 text-slate text-xs">
					This board does not exist or you don't have permission to view it.
				</p>
				<Button
					className="mt-6"
					onClick={() => window.history.back()}
					size="sm"
					variant="primary"
				>
					<ArrowLeft className="size-4" />
					<span>Back to Dashboard</span>
				</Button>
			</div>
		);
	}

	const board = boardQuery.data;

	// Build active editing users map (cardId -> array of users)
	const activeEditingUsersMap: Record<
		string,
		Array<{ name: string; email: string }>
	> = {};
	for (const u of presenceUsers) {
		if (u.activeCardId && u.userId !== session?.data?.user?.id) {
			if (!activeEditingUsersMap[u.activeCardId]) {
				activeEditingUsersMap[u.activeCardId] = [];
			}
			activeEditingUsersMap[u.activeCardId].push({
				email: u.email,
				name: u.name,
			});
		}
	}

	const activeFiltersCount =
		(filters.search ? 1 : 0) +
		filters.priorities.length +
		filters.assigneeIds.length +
		filters.labelIds.length;

	return (
		<div className="flex h-[calc(100vh-64px)] flex-col overflow-hidden bg-canvas">
			{/* Board Header */}
			<BoardHeader
				activeFiltersCount={activeFiltersCount}
				board={{
					description: board.description,
					id: board.id,
					title: board.title,
					workspaceId: board.workspaceId,
				}}
				isFiltersOpen={isFiltersOpen}
				isSocketConnected={isSocketConnected}
				onOpenAddColumn={() => setIsAddColumnOpen(true)}
				onOpenDeleteBoard={() => setIsDeleteBoardOpen(true)}
				onOpenEditBoard={() => setIsEditBoardOpen(true)}
				onOpenHotkeys={() => setIsHotkeysOpen(true)}
				onToggleFilters={() => setIsFiltersOpen((prev) => !prev)}
				presenceUsers={presenceUsers}
				userRole={board.userRole}
			/>

			{/* Agile Filters Bar */}
			{isFiltersOpen && (
				<AgileFilters
					boardLabels={board.labels}
					currentUserId={session?.data?.user?.id}
					filters={filters}
					onChange={setFilters}
					searchRef={searchInputRef}
					workspaceMembers={board.workspaceMembers}
				/>
			)}

			{/* Kanban Board Canvas */}
			<KanbanBoard
				activeEditingUsersMap={activeEditingUsersMap}
				boardId={board.id}
				boardLabels={board.labels}
				filters={filters}
				initialCards={board.cards as any}
				initialColumns={board.columns}
				onBroadcastEditCard={broadcastEditCard}
				onBroadcastEvent={broadcastEvent}
				onSelectCardId={setSelectedCardId}
				selectedCardId={selectedCardId}
				userRole={board.userRole}
				workspaceMembers={board.workspaceMembers}
			/>

			{/* Add Column Dialog */}
			<CreateColumnDialog
				isOpen={isAddColumnOpen}
				onClose={() => setIsAddColumnOpen(false)}
				onSubmit={({ title, wipLimit, color }) => {
					createColumnMutation.mutate({
						boardId: board.id,
						color,
						title,
						wipLimit,
					});
				}}
			/>

			{/* Edit Board Dialog */}
			<EditBoardDialog
				board={{
					description: board.description,
					id: board.id,
					title: board.title,
				}}
				isOpen={isEditBoardOpen}
				onClose={() => setIsEditBoardOpen(false)}
				onSubmit={({ title, description }) => {
					updateBoardMutation.mutate({
						description,
						id: board.id,
						title,
					});
				}}
			/>

			{/* Delete Board Confirmation Dialog */}
			<AlertDialog
				onOpenChange={setIsDeleteBoardOpen}
				open={isDeleteBoardOpen}
			>
				<AlertDialogPopup className="max-w-md">
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Kanban Board?</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete{" "}
							<span className="font-semibold text-ink dark:text-white">
								&ldquo;{board.title}&rdquo;
							</span>
							? This will permanently delete all columns, cards, checklists, and
							activity history in this board. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								deleteBoardMutation.mutate({ id: board.id });
							}}
						>
							Delete Board
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogPopup>
			</AlertDialog>

			{/* Hotkeys Dialog */}
			<HotkeysDialog
				isOpen={isHotkeysOpen}
				onClose={() => setIsHotkeysOpen(false)}
			/>
		</div>
	);
}
