import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Avatar } from "@veloboard/ui/components/avatar";
import { Badge } from "@veloboard/ui/components/badge";
import { Calendar, CheckSquare, GripVertical, Sparkles } from "lucide-react";

export interface KanbanCardData {
	activeEditingUsers?: Array<{
		name: string;
		email: string;
	}>;
	assignees?: Array<{
		id: string;
		name: string;
		email: string;
		image?: string | null;
	}>;
	boardId: string;
	checklists?: Array<{
		id: string;
		title: string;
		items: Array<{
			id: string;
			content: string;
			isCompleted: boolean;
		}>;
	}>;
	columnId: string;
	description?: string | null;
	dueDate?: Date | string | null;
	id: string;
	labels?: Array<{
		id: string;
		name: string;
		colorHex: string;
	}>;
	positionRank: string;
	priority: "urgent" | "high" | "medium" | "low";
	storyPoints?: number | null;
	title: string;
}

interface KanbanCardProps {
	card: KanbanCardData;
	isOverlay?: boolean;
	onClick: () => void;
}

export function KanbanCard({ card, onClick, isOverlay }: KanbanCardProps) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		data: {
			card,
			type: "Card",
		},
		id: card.id,
	});

	const style = {
		opacity: isDragging ? 0.3 : 1,
		transform: CSS.Translate.toString(transform),
		transition,
	};

	// Calculate checklist statistics
	let totalItems = 0;
	let completedItems = 0;
	if (card.checklists) {
		for (const cl of card.checklists) {
			if (cl.items) {
				totalItems += cl.items.length;
				completedItems += cl.items.filter((i) => i.isCompleted).length;
			}
		}
	}

	const isEditing =
		card.activeEditingUsers && card.activeEditingUsers.length > 0;

	return (
		<div
			className={`group relative flex cursor-pointer flex-col gap-2 rounded-xl border bg-canvas p-3.5 shadow-elevation-1 transition-all hover:border-hairline-strong hover:shadow-elevation-2 ${
				isOverlay ? "rotate-2 shadow-elevation-3 ring-2 ring-brand-blue" : ""
			} ${
				isEditing
					? "ring-2 ring-amber-400 ring-offset-1 dark:ring-amber-500"
					: "border-hairline-soft"
			}`}
			onClick={onClick}
			ref={setNodeRef}
			style={style}
		>
			{/* Active Editing Presence Tag */}
			{isEditing && (
				<div className="absolute -top-2.5 right-3 flex animate-pulse items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 font-semibold text-[10px] text-white shadow-xs">
					<Sparkles className="size-2.5" />
					<span>{card.activeEditingUsers![0].name} editing</span>
				</div>
			)}

			{/* Top Meta: Labels & Drag Grip */}
			<div className="flex items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-1.5 overflow-hidden">
					{card.labels &&
						card.labels.map((lbl) => (
							<span
								className="inline-flex items-center rounded-full border px-2 py-0.5 font-medium text-[11px]"
								key={lbl.id}
								style={{
									backgroundColor: `${lbl.colorHex}18`,
									borderColor: `${lbl.colorHex}40`,
									color: lbl.colorHex,
								}}
							>
								{lbl.name}
							</span>
						))}
				</div>

				<button
					type="button"
					{...attributes}
					{...listeners}
					className="cursor-grab text-steel opacity-0 transition-opacity hover:text-ink active:cursor-grabbing group-hover:opacity-100"
					onClick={(e) => e.stopPropagation()}
				>
					<GripVertical className="size-4" />
				</button>
			</div>

			{/* Card Title */}
			<h4 className="font-medium text-ink text-sm leading-snug tracking-tight">
				{card.title}
			</h4>

			{/* Checklist Progress Bar */}
			{totalItems > 0 && (
				<div className="flex flex-col gap-1">
					<div className="flex items-center justify-between text-[11px] text-slate">
						<span className="flex items-center gap-1">
							<CheckSquare className="size-3 text-steel" />
							<span>
								{completedItems}/{totalItems}
							</span>
						</span>
						<span>{Math.round((completedItems / totalItems) * 100)}%</span>
					</div>
					<div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
						<div
							className={`h-full transition-all duration-300 ${
								completedItems === totalItems
									? "bg-emerald-500"
									: "bg-brand-blue"
							}`}
							style={{
								width: `${(completedItems / totalItems) * 100}%`,
							}}
						/>
					</div>
				</div>
			)}

			{/* Bottom Row: Priority, Story Points, Due Date & Assignees */}
			<div className="mt-1 flex items-center justify-between pt-1 text-xs">
				<div className="flex flex-wrap items-center gap-1.5">
					<Badge variant={card.priority}>{card.priority}</Badge>

					{card.storyPoints !== undefined && card.storyPoints !== null && (
						<span className="inline-flex items-center rounded-md bg-surface px-1.5 py-0.5 font-semibold text-[11px] text-charcoal">
							{card.storyPoints} SP
						</span>
					)}

					{card.dueDate && (
						<span className="flex items-center gap-0.5 text-[11px] text-slate">
							<Calendar className="size-3 text-steel" />
							<span>
								{new Date(card.dueDate).toLocaleDateString(undefined, {
									day: "numeric",
									month: "short",
								})}
							</span>
						</span>
					)}
				</div>

				{/* Assignees Avatars Stack */}
				{card.assignees && card.assignees.length > 0 && (
					<div className="flex -space-x-1.5 overflow-hidden">
						{card.assignees.slice(0, 3).map((a) => (
							<Avatar
								className="ring-2 ring-canvas"
								fallback={a.name}
								key={a.id}
								size="xs"
								src={a.image}
							/>
						))}
						{card.assignees.length > 3 && (
							<div className="flex size-6 items-center justify-center rounded-full bg-surface font-semibold text-[9px] text-slate ring-2 ring-canvas">
								+{card.assignees.length - 3}
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
