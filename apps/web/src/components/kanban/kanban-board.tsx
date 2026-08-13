import {
	closestCorners,
	type CollisionDetection,
	DndContext,
	type DragEndEvent,
	type DragOverEvent,
	type DragStartEvent,
	getFirstCollision,
	pointerWithin,
	PointerSensor,
	rectIntersection,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	horizontalListSortingStrategy,
	SortableContext,
} from "@dnd-kit/sortable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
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
	userRole?: string;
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
	userRole,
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
		onError: (err: any, _vars, context: any) => {
			toast.error(err.message || "Failed to move card");
			// Rollback cards state
			if (context?.prevCards) {
				setCards(context.prevCards);
			}
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: orpc.boards.getById.queryOptions({ input: { id: boardId } })
					.queryKey,
			});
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

	const deleteColumnMutation = useMutation({
		...orpc.columns.delete.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to delete column");
		},
		onSuccess: (_, vars) => {
			toast.success("Column deleted");
			setColumns((prev) => prev.filter((c) => c.id !== vars.id));
			setCards((prev) => prev.filter((c) => c.columnId !== vars.id));
			queryClient.invalidateQueries({
				queryKey: orpc.boards.getById.queryOptions({ input: { id: boardId } })
					.queryKey,
			});
			onBroadcastEvent?.({
				boardId,
				columnId: vars.id,
				type: "COLUMN_DELETED",
			});
		},
	});

	const handleDeleteColumn = (columnId: string) => {
		deleteColumnMutation.mutate({ id: columnId });
	};

	const canDeleteColumn = ["owner", "admin"].includes(userRole || "");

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

	const customCollisionDetection: CollisionDetection = useCallback(
		(args) => {
			if (activeColumn) {
				return closestCorners(args);
			}

			const pointerCollisions = pointerWithin(args);
			if (pointerCollisions.length > 0) {
				return pointerCollisions;
			}

			const rectCollisions = rectIntersection(args);
			if (rectCollisions.length > 0) {
				return rectCollisions;
			}

			return closestCorners(args);
		},
		[activeColumn]
	);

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

			// Target column is determined by over card / column or activeCardObj
			let targetColumnId = activeCardObj.columnId;
			if (over.data.current?.type === "Card") {
				targetColumnId = over.data.current.card.columnId;
			} else if (over.data.current?.type === "Column") {
				targetColumnId = String(over.id);
			}

			// All cards in target column except activeCard, sorted by positionRank
			const targetColumnCards = cards
				.filter((c) => c.columnId === targetColumnId && c.id !== activeId)
				.sort((a, b) => (a.positionRank < b.positionRank ? -1 : 1));

			let insertIndex = targetColumnCards.length;
			if (over.data.current?.type === "Card") {
				const overCardIndex = targetColumnCards.findIndex(
					(c) => c.id === overId
				);
				if (overCardIndex !== -1) {
					const isBelowOverItem =
						active.rect.current.translated &&
						over.rect &&
						active.rect.current.translated.top >
							over.rect.top + over.rect.height / 2;
					insertIndex = isBelowOverItem ? overCardIndex + 1 : overCardIndex;
				}
			} else if (over.data.current?.type === "Column") {
				insertIndex = targetColumnCards.length;
			}

			let newRank: string;
			if (targetColumnCards.length === 0) {
				newRank = LexoRank.initial(0);
			} else if (insertIndex <= 0) {
				newRank = LexoRank.between(null, targetColumnCards[0].positionRank);
			} else if (insertIndex >= targetColumnCards.length) {
				newRank = LexoRank.between(
					targetColumnCards[targetColumnCards.length - 1].positionRank,
					null
				);
			} else {
				newRank = LexoRank.between(
					targetColumnCards[insertIndex - 1].positionRank,
					targetColumnCards[insertIndex].positionRank
				);
			}

			// Snapshot current cards for rollback
			const prevCards = [...cards];

			// Optimistically set new rank & columnId
			setCards((prev) =>
				prev.map((c) =>
					c.id === activeId
						? { ...c, columnId: targetColumnId, positionRank: newRank }
						: c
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
				collisionDetection={customCollisionDetection}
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
									onDeleteColumn={
										canDeleteColumn ? handleDeleteColumn : undefined
									}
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
