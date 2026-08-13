import {
	closestCorners,
	DndContext,
	type DragEndEvent,
	type DragOverEvent,
	type DragStartEvent,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	horizontalListSortingStrategy,
	SortableContext,
} from "@dnd-kit/sortable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LexoRank } from "../../utils/lexorank";
import { orpc } from "../../utils/orpc";
import type { FilterCriteria } from "./agile-filters";
import { CardDrawer } from "./card-drawer";
import { KanbanCard, type KanbanCardData } from "./kanban-card";
import { KanbanColumn, type KanbanColumnData } from "./kanban-column";

interface KanbanBoardProps {
	activeEditingUsersMap?: Record<
		string,
		Array<{ name: string; email: string }>
	>;
	boardId: string;
	boardLabels?: Array<{
		id: string;
		name: string;
		colorHex: string;
	}>;
	filters: FilterCriteria;
	initialCards: KanbanCardData[];
	initialColumns: KanbanColumnData[];
	onBroadcastEditCard?: (cardId?: string | null) => void;
	onBroadcastEvent?: (event: any) => void;
	onSelectCardId?: (cardId: string | null) => void;
	selectedCardId?: string | null;
	workspaceMembers?: Array<{
		id: string;
		name: string;
		email: string;
		image?: string | null;
	}>;
}

export function KanbanBoard({
	boardId,
	initialColumns,
	initialCards,
	boardLabels = [],
	workspaceMembers = [],
	filters,
	activeEditingUsersMap = {},
	onBroadcastEditCard,
	onBroadcastEvent,
	selectedCardId,
	onSelectCardId,
}: KanbanBoardProps) {
	const queryClient = useQueryClient();

	const [columns, setColumns] = useState<KanbanColumnData[]>(initialColumns);
	const [cards, setCards] = useState<KanbanCardData[]>(initialCards);
	const [activeCard, setActiveCard] = useState<KanbanCardData | null>(null);
	const [activeColumn, setActiveColumn] = useState<KanbanColumnData | null>(
		null
	);
	const [drawerCard, setDrawerCard] = useState<KanbanCardData | null>(null);

	useEffect(() => {
		setColumns(initialColumns);
	}, [initialColumns]);

	useEffect(() => {
		setCards(initialCards);
		if (selectedCardId) {
			const found = initialCards.find((c) => c.id === selectedCardId);
			if (found) {
				setDrawerCard(found);
			}
		}
	}, [initialCards, selectedCardId]);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: {
				distance: 5,
			},
		})
	);

	// Mutations
	const moveCardMutation = useMutation({
		...orpc.cards.move.mutationOptions(),
		onError: (err: any, vars, context: any) => {
			toast.error(err.message || "Failed to move card");
			// Rollback cards state
			if (context?.prevCards) {
				setCards(context.prevCards);
			}
		},
		onSuccess: (data) => {
			onBroadcastEvent?.({
				boardId,
				cardId: data.card.id,
				newRank: data.card.positionRank,
				sourceColumnId: data.sourceColumnId,
				targetColumnId: data.targetColumnId,
				type: "CARD_MOVED",
			});
		},
	});

	const reorderColumnMutation = useMutation({
		...orpc.columns.reorder.mutationOptions(),
		onSuccess: (data) => {
			onBroadcastEvent?.({
				boardId,
				columnId: data.id,
				newRank: data.positionRank,
				type: "COLUMN_REORDERED",
			});
		},
	});

	const createCardMutation = useMutation({
		...orpc.cards.create.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to create card");
		},
		onSuccess: (newCard) => {
			toast.success("Card created");
			queryClient.invalidateQueries({
				queryKey: orpc.boards.getById.queryOptions({ input: { id: boardId } })
					.queryKey,
			});
			onBroadcastEvent?.({
				boardId,
				card: newCard,
				columnId: newCard.columnId,
				type: "CARD_CREATED",
			});
		},
	});

	const handleAddCard = (columnId: string, title: string) => {
		createCardMutation.mutate({
			boardId,
			columnId,
			title,
		});
	};

	// Filter predicate logic
	const filteredCards = cards.filter((c) => {
		if (filters.search) {
			const q = filters.search.toLowerCase();
			const matchesTitle = c.title.toLowerCase().includes(q);
			const matchesDesc = c.description?.toLowerCase().includes(q);
			if (!(matchesTitle || matchesDesc)) {
				return false;
			}
		}

		if (
			filters.priorities.length > 0 &&
			!filters.priorities.includes(c.priority)
		) {
			return false;
		}

		if (filters.assigneeIds.length > 0) {
			const cardAssigneeIds = (c.assignees || []).map((a) => a.id);
			const hasAny = filters.assigneeIds.some((id) =>
				cardAssigneeIds.includes(id)
			);
			if (!hasAny) {
				return false;
			}
		}

		if (filters.labelIds.length > 0) {
			const cardLabelIds = (c.labels || []).map((l) => l.id);
			const hasAny = filters.labelIds.some((id) => cardLabelIds.includes(id));
			if (!hasAny) {
				return false;
			}
		}

		return true;
	});

	// Attach active editing presence
	const enrichedCards = filteredCards.map((c) => ({
		...c,
		activeEditingUsers: activeEditingUsersMap[c.id] || [],
	}));

	const handleDragStart = (event: DragStartEvent) => {
		const { active } = event;
		if (active.data.current?.type === "Column") {
			setActiveColumn(active.data.current.column);
			return;
		}
		if (active.data.current?.type === "Card") {
			setActiveCard(active.data.current.card);
		}
	};

	const handleDragOver = (event: DragOverEvent) => {
		const { active, over } = event;
		if (!over) {
			return;
		}

		const activeId = active.id;
		const overId = over.id;

		if (activeId === overId) {
			return;
		}

		const isActiveCard = active.data.current?.type === "Card";
		const isOverCard = over.data.current?.type === "Card";

		if (!isActiveCard) {
			return;
		}

		// Dropping a card over another card
		if (isActiveCard && isOverCard) {
			setCards((prev) => {
				const activeIndex = prev.findIndex((c) => c.id === activeId);
				const overIndex = prev.findIndex((c) => c.id === overId);

				if (activeIndex === -1 || overIndex === -1) {
					return prev;
				}

				if (prev[activeIndex].columnId !== prev[overIndex].columnId) {
					const updated = [...prev];
					updated[activeIndex] = {
						...updated[activeIndex],
						columnId: prev[overIndex].columnId,
					};
					return updated;
				}
				return prev;
			});
		}

		// Dropping a card over a column directly
		const isOverColumn = over.data.current?.type === "Column";
		if (isActiveCard && isOverColumn) {
			setCards((prev) => {
				const activeIndex = prev.findIndex((c) => c.id === activeId);
				if (activeIndex === -1) {
					return prev;
				}
				if (prev[activeIndex].columnId !== overId) {
					const updated = [...prev];
					updated[activeIndex] = {
						...updated[activeIndex],
						columnId: String(overId),
					};
					return updated;
				}
				return prev;
			});
		}
	};

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;
		setActiveCard(null);
		setActiveColumn(null);

		if (!over) {
			return;
		}

		const activeId = active.id;
		const overId = over.id;

		// 1. Column Reordering
		if (active.data.current?.type === "Column") {
			if (activeId === overId) {
				return;
			}

			const oldIndex = columns.findIndex((c) => c.id === activeId);
			const newIndex = columns.findIndex((c) => c.id === overId);

			if (oldIndex === -1 || newIndex === -1) {
				return;
			}

			const newCols = [...columns];
			const [movedCol] = newCols.splice(oldIndex, 1);
			newCols.splice(newIndex, 0, movedCol);

			// Calculate new Lexorank
			const prevColRank = newCols[newIndex - 1]?.positionRank ?? null;
			const nextColRank = newCols[newIndex + 1]?.positionRank ?? null;
			const newRank = LexoRank.between(prevColRank, nextColRank);

			movedCol.positionRank = newRank;
			setColumns(newCols);

			reorderColumnMutation.mutate({
				id: String(activeId),
				newRank,
			});
			return;
		}

		// 2. Card Reordering
		if (active.data.current?.type === "Card") {
			const activeCardObj = cards.find((c) => c.id === activeId);
			if (!activeCardObj) {
				return;
			}

			// Target column is determined by activeCardObj.columnId after dragOver
			const targetColumnId = activeCardObj.columnId;
			const columnCards = cards.filter((c) => c.columnId === targetColumnId);

			const targetIndex = columnCards.findIndex((c) => c.id === activeId);

			const prevRank =
				targetIndex > 0 ? columnCards[targetIndex - 1]?.positionRank : null;
			const nextRank =
				targetIndex < columnCards.length - 1
					? columnCards[targetIndex + 1]?.positionRank
					: null;

			const newRank = LexoRank.between(prevRank, nextRank);

			// Snapshot current cards for rollback
			const prevCards = [...cards];

			// Optimistically set new rank
			setCards((prev) =>
				prev.map((c) =>
					c.id === activeId ? { ...c, positionRank: newRank } : c
				)
			);

			moveCardMutation.mutate(
				{
					cardId: String(activeId),
					newPositionRank: newRank,
					strictWip: true,
					targetColumnId,
				},
				{
					// Pass snapshot into mutation context
					onMutate: () => ({ prevCards }),
				} as any
			);
		}
	};

	const columnIds = columns.map((c) => c.id);

	return (
		<div className="flex h-full flex-1 overflow-x-auto p-6">
			<DndContext
				collisionDetection={closestCorners}
				onDragEnd={handleDragEnd}
				onDragOver={handleDragOver}
				onDragStart={handleDragStart}
				sensors={sensors}
			>
				<div className="flex items-start gap-5">
					<SortableContext
						items={columnIds}
						strategy={horizontalListSortingStrategy}
					>
						{columns.map((column) => {
							const colCards = enrichedCards
								.filter((c) => c.columnId === column.id)
								.sort((a, b) => (a.positionRank < b.positionRank ? -1 : 1));

							return (
								<KanbanColumn
									cards={colCards}
									column={column}
									key={column.id}
									onAddCard={handleAddCard}
									onCardClick={(c) => {
										setDrawerCard(c);
										onSelectCardId?.(c.id);
									}}
								/>
							);
						})}
					</SortableContext>
				</div>

				{/* Drag Overlay for 60fps smooth dragged ghost */}
				{/* Column drag overlay */}
				{activeColumn && (
					<KanbanColumn
						cards={enrichedCards.filter((c) => c.columnId === activeColumn.id)}
						column={activeColumn}
						isOverlay
						onAddCard={() => {}}
						onCardClick={() => {}}
					/>
				)}

				{/* Card drag overlay */}
				{activeCard && (
					<KanbanCard card={activeCard} isOverlay onClick={() => {}} />
				)}
			</DndContext>

			{/* Card Details Drawer */}
			<CardDrawer
				boardLabels={boardLabels}
				card={drawerCard}
				columns={columns}
				isOpen={!!drawerCard}
				onBroadcastEditCard={onBroadcastEditCard}
				onCardDeleted={() => {
					queryClient.invalidateQueries({
						queryKey: orpc.boards.getById.queryOptions({
							input: { id: boardId },
						}).queryKey,
					});
				}}
				onCardUpdated={() => {
					queryClient.invalidateQueries({
						queryKey: orpc.boards.getById.queryOptions({
							input: { id: boardId },
						}).queryKey,
					});
				}}
				onClose={() => {
					setDrawerCard(null);
					onSelectCardId?.(null);
				}}
				workspaceMembers={workspaceMembers}
			/>
		</div>
	);
}
