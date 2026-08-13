import {
	SortableContext,
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@veloboard/ui/components/dropdown-menu";
import { Textarea } from "@veloboard/ui/components/textarea";
import {
	AlertTriangle,
	GripHorizontal,
	MoreHorizontal,
	Plus,
	Trash2,
	X,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { KanbanCard, type KanbanCardData } from "./kanban-card";

export interface KanbanColumnData {
	boardId: string;
	color?: string | null;
	id: string;
	positionRank: string;
	title: string;
	wipLimit?: number | null;
}

interface KanbanColumnProps {
	cards: KanbanCardData[];
	column: KanbanColumnData;
	isOverlay?: boolean;
	onAddCard: (columnId: string, title: string) => void;
	onCardClick: (card: KanbanCardData) => void;
	onDeleteColumn?: (columnId: string) => void;
}

export function KanbanColumn({
	column,
	cards,
	onCardClick,
	onAddCard,
	onDeleteColumn,
	isOverlay,
}: KanbanColumnProps) {
	const [isAddingCard, setIsAddingCard] = useState(false);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [newCardTitle, setNewCardTitle] = useState("");

	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		data: {
			column,
			type: "Column",
		},
		id: column.id,
	});

	const style = {
		opacity: isDragging ? 0.3 : 1,
		transform: CSS.Translate.toString(transform),
		transition,
	};

	const cardIds = cards.map((c) => c.id);

	// Total story points
	const totalStoryPoints = cards.reduce(
		(acc, c) => acc + (c.storyPoints || 0),
		0
	);

	const cardCount = cards.length;
	const wipLimit = column.wipLimit ?? 0;
	const isWipReached = wipLimit > 0 && cardCount >= wipLimit;
	const isWipExceeded = wipLimit > 0 && cardCount > wipLimit;

	const handleCreateCard = (e: React.FormEvent) => {
		e.preventDefault();
		if (!newCardTitle.trim()) {
			return;
		}
		onAddCard(column.id, newCardTitle.trim());
		setNewCardTitle("");
		setIsAddingCard(false);
	};

	return (
		<div
			className={`flex h-full max-h-full w-80 shrink-0 flex-col rounded-2xl border bg-surface-soft p-3.5 transition-all ${
				isOverlay
					? "rotate-1 shadow-elevation-4 ring-2 ring-brand-blue"
					: "border-hairline shadow-elevation-0"
			}`}
			ref={setNodeRef}
			style={style}
		>
			{/* Column Header */}
			<div className="mb-3 flex items-center justify-between gap-2 px-1">
				<div className="flex items-center gap-2 overflow-hidden">
					{/* Color bar indicator */}
					<div
						className={`size-2.5 rounded-full ${
							column.color === "blue"
								? "bg-brand-blue"
								: column.color === "amber"
									? "bg-amber-500"
									: column.color === "purple"
										? "bg-purple-500"
										: column.color === "emerald"
											? "bg-emerald-500"
											: "bg-slate-400"
						}`}
					/>
					<h3 className="truncate font-semibold text-charcoal text-sm">
						{column.title}
					</h3>

					{/* Card Count & WIP Limit Badge */}
					<span
						className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold text-[11px] ${
							isWipExceeded
								? "border border-rose-200 bg-rose-100 text-rose-700"
								: isWipReached
									? "border border-amber-200 bg-amber-100 text-amber-800"
									: "bg-surface text-slate"
						}`}
					>
						{isWipExceeded && (
							<AlertTriangle className="size-3 text-rose-600" />
						)}
						<span>{cardCount}</span>
						{wipLimit > 0 && <span className="opacity-70">/ {wipLimit}</span>}
					</span>
				</div>

				<div className="flex items-center gap-1">
					{totalStoryPoints > 0 && (
						<span className="rounded-md bg-white/80 px-1.5 py-0.5 font-medium text-[10px] text-slate shadow-2xs">
							{totalStoryPoints} SP
						</span>
					)}

					{onDeleteColumn && !isOverlay && (
						<>
							<DropdownMenu>
								<DropdownMenuTrigger
									render={
										<button
											aria-label="Column actions"
											className="rounded-full p-1 text-steel transition-colors hover:bg-surface hover:text-ink focus:outline-none"
											type="button"
										>
											<MoreHorizontal className="size-4" />
										</button>
									}
								/>
								<DropdownMenuContent align="end" className="w-40 bg-card">
									<DropdownMenuGroup>
										<DropdownMenuItem
											className="text-destructive focus:bg-destructive/10 focus:text-destructive"
											onClick={() => setIsDeleteDialogOpen(true)}
											variant="destructive"
										>
											<Trash2 className="mr-2 size-3.5" />
											<span>Delete Column</span>
										</DropdownMenuItem>
									</DropdownMenuGroup>
								</DropdownMenuContent>
							</DropdownMenu>

							<AlertDialog
								onOpenChange={setIsDeleteDialogOpen}
								open={isDeleteDialogOpen}
							>
								<AlertDialogPopup className="max-w-md">
									<AlertDialogHeader>
										<AlertDialogTitle>Delete Column?</AlertDialogTitle>
										<AlertDialogDescription>
											Are you sure you want to delete column{" "}
											<span className="font-semibold text-ink dark:text-white">
												&ldquo;{column.title}&rdquo;
											</span>
											? All {cardCount} {cardCount === 1 ? "card" : "cards"} in
											this column will be permanently deleted.
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>Cancel</AlertDialogCancel>
										<AlertDialogAction
											onClick={() => {
												onDeleteColumn(column.id);
											}}
										>
											Delete Column
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogPopup>
							</AlertDialog>
						</>
					)}

					<button
						type="button"
						{...attributes}
						{...listeners}
						className="cursor-grab p-1 text-steel transition-colors hover:text-ink active:cursor-grabbing"
					>
						<GripHorizontal className="size-4" />
					</button>
				</div>
			</div>

			{/* Column Cards Drop Area */}
			<div className="min-h-[120px] flex-1 space-y-2.5 overflow-y-auto pr-1 pb-1">
				<SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
					{cards.map((card) => (
						<KanbanCard
							card={card}
							key={card.id}
							onClick={() => onCardClick(card)}
						/>
					))}
				</SortableContext>
			</div>

			{/* Column Footer: Inline Card Creation */}
			<div className="mt-2 border-hairline-soft border-t pt-2">
				{isAddingCard ? (
					<form className="flex flex-col gap-2" onSubmit={handleCreateCard}>
						<Textarea
							autoFocus
							className="min-h-16 rounded-lg p-2.5 text-xs"
							onChange={(e) => setNewCardTitle(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter" && !e.shiftKey) {
									e.preventDefault();
									handleCreateCard(e);
								} else if (e.key === "Escape") {
									setIsAddingCard(false);
								}
							}}
							placeholder="What needs to be done?"
							rows={2}
							value={newCardTitle}
						/>
						<div className="flex items-center justify-between">
							<Button size="sm" type="submit" variant="primary">
								Add Card
							</Button>
							<Button
								onClick={() => setIsAddingCard(false)}
								size="sm"
								type="button"
								variant="ghost"
							>
								<X className="size-3.5" />
								Cancel
							</Button>
						</div>
					</form>
				) : (
					<button
						className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 font-medium text-slate text-xs transition-colors hover:bg-surface hover:text-ink active:bg-hairline"
						onClick={() => setIsAddingCard(true)}
						type="button"
					>
						<Plus className="size-3.5" />
						<span>Add Card</span>
					</button>
				)}
			</div>
		</div>
	);
}
