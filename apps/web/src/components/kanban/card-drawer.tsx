import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogPopup,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@veloboard/ui/components/alert-dialog";
import { Avatar } from "@veloboard/ui/components/avatar";
import { Button } from "@veloboard/ui/components/button";
import { Input } from "@veloboard/ui/components/input";
import { Textarea } from "@veloboard/ui/components/textarea";
import {
	AlignLeft,
	CheckSquare,
	Clock,
	MessageSquare,
	Plus,
	Send,
	Tag,
	Trash2,
	Users,
	X,
} from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { orpc } from "../../utils/orpc";
import type { KanbanCardData } from "./kanban-card";

interface CardDrawerProps {
	boardLabels?: Array<{
		id: string;
		name: string;
		colorHex: string;
	}>;
	card: KanbanCardData | null;
	columns?: Array<{
		id: string;
		title: string;
	}>;
	isOpen: boolean;
	onBroadcastEditCard?: (cardId?: string | null) => void;
	onCardDeleted?: () => void;
	onCardUpdated?: () => void;
	onClose: () => void;
	workspaceMembers?: Array<{
		id: string;
		name: string;
		email: string;
		image?: string | null;
	}>;
}

export function CardDrawer({
	card,
	isOpen,
	onClose,
	workspaceMembers = [],
	boardLabels = [],
	columns = [],
	onCardUpdated,
	onCardDeleted,
	onBroadcastEditCard,
}: CardDrawerProps) {
	if (!(card && isOpen)) {
		return null;
	}

	return (
		<CardDrawerInner
			boardLabels={boardLabels}
			card={card}
			columns={columns}
			onBroadcastEditCard={onBroadcastEditCard}
			onCardDeleted={onCardDeleted}
			onCardUpdated={onCardUpdated}
			onClose={onClose}
			workspaceMembers={workspaceMembers}
		/>
	);
}

function CardDrawerInner({
	card,
	onClose,
	workspaceMembers = [],
	boardLabels = [],
	columns = [],
	onCardUpdated,
	onCardDeleted,
	onBroadcastEditCard,
}: Omit<CardDrawerProps, "isOpen"> & { card: KanbanCardData }) {
	const queryClient = useQueryClient();

	// Local state for instant editing
	const [title, setTitle] = useState(card.title);
	const [description, setDescription] = useState(card.description || "");
	const [priority, setPriority] = useState(card.priority);
	const [storyPoints, setStoryPoints] = useState<number | undefined>(
		card.storyPoints ?? undefined
	);
	const [commentText, setCommentText] = useState("");
	const [newChecklistTitle, setNewChecklistTitle] = useState("");
	const [isAddingChecklist, setIsAddingChecklist] = useState(false);
	const [newItemText, setNewItemText] = useState<Record<string, string>>({});
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [deletingChecklist, setDeletingChecklist] = useState<{
		id: string;
		title: string;
	} | null>(null);

	useEffect(() => {
		setTitle(card.title);
		setDescription(card.description || "");
		setPriority(card.priority);
		setStoryPoints(card.storyPoints ?? undefined);
		onBroadcastEditCard?.(card.id);

		return () => {
			onBroadcastEditCard?.(null);
		};
	}, [card.id]);

	// Fetch activities and comments
	const activitiesQuery = useQuery(
		orpc.activities.listByCard.queryOptions({
			input: { cardId: card.id },
		})
	);

	// Mutations
	const updateCardMutation = useMutation({
		...orpc.cards.update.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to update card");
		},
		onSuccess: () => {
			onCardUpdated?.();
		},
	});

	const setAssigneesMutation = useMutation({
		...orpc.cards.setAssignees.mutationOptions(),
		onSuccess: () => {
			onCardUpdated?.();
		},
	});

	const setLabelsMutation = useMutation({
		...orpc.cards.setLabels.mutationOptions(),
		onSuccess: () => {
			onCardUpdated?.();
		},
	});

	const deleteCardMutation = useMutation({
		...orpc.cards.delete.mutationOptions(),
		onSuccess: () => {
			toast.success("Card deleted");
			onCardDeleted?.();
			onClose();
		},
	});

	const addCommentMutation = useMutation({
		...orpc.activities.addComment.mutationOptions(),
		onSuccess: () => {
			setCommentText("");
			activitiesQuery.refetch();
		},
	});

	const createChecklistMutation = useMutation({
		...orpc.checklists.create.mutationOptions(),
		onSuccess: () => {
			setNewChecklistTitle("");
			setIsAddingChecklist(false);
			onCardUpdated?.();
		},
	});

	const addChecklistItemMutation = useMutation({
		...orpc.checklists.addItem.mutationOptions(),
		onSuccess: (_, vars) => {
			setNewItemText((prev) => ({ ...prev, [vars.checklistId]: "" }));
			onCardUpdated?.();
		},
	});

	const updateChecklistItemMutation = useMutation({
		...orpc.checklists.updateItem.mutationOptions(),
		onSuccess: () => {
			onCardUpdated?.();
		},
	});

	const deleteChecklistMutation = useMutation({
		...orpc.checklists.delete.mutationOptions(),
		onSuccess: () => {
			onCardUpdated?.();
		},
	});

	const handleTitleBlur = () => {
		if (title.trim() && title !== card.title) {
			updateCardMutation.mutate({ id: card.id, title: title.trim() });
		}
	};

	const handleDescriptionBlur = () => {
		if (description !== (card.description || "")) {
			updateCardMutation.mutate({
				description: description.trim() || null,
				id: card.id,
			});
		}
	};

	const handlePriorityChange = (newP: "urgent" | "high" | "medium" | "low") => {
		setPriority(newP);
		updateCardMutation.mutate({ id: card.id, priority: newP });
	};

	const handleStoryPointsChange = (sp?: number) => {
		setStoryPoints(sp);
		updateCardMutation.mutate({ id: card.id, storyPoints: sp ?? null });
	};

	const toggleAssignee = (userId: string) => {
		const currentIds = (card.assignees || []).map((a) => a.id);
		const newIds = currentIds.includes(userId)
			? currentIds.filter((id) => id !== userId)
			: [...currentIds, userId];
		setAssigneesMutation.mutate({ cardId: card.id, userIds: newIds });
	};

	const toggleLabel = (labelId: string) => {
		const currentIds = (card.labels || []).map((l) => l.id);
		const newIds = currentIds.includes(labelId)
			? currentIds.filter((id) => id !== labelId)
			: [...currentIds, labelId];
		setLabelsMutation.mutate({ cardId: card.id, labelIds: newIds });
	};

	const handleAddComment = (e: React.FormEvent) => {
		e.preventDefault();
		if (!commentText.trim()) {
			return;
		}
		addCommentMutation.mutate({ cardId: card.id, comment: commentText.trim() });
	};

	const handleCreateChecklist = (e: React.FormEvent) => {
		e.preventDefault();
		if (!newChecklistTitle.trim()) {
			return;
		}
		createChecklistMutation.mutate({
			cardId: card.id,
			title: newChecklistTitle.trim(),
		});
	};

	const handleAddItem = (checklistId: string) => {
		const text = newItemText[checklistId];
		if (!(text && text.trim())) {
			return;
		}
		addChecklistItemMutation.mutate({
			checklistId,
			content: text.trim(),
		});
	};

	return (
		<div className="fade-in fixed inset-0 z-50 flex animate-in justify-end bg-black/40 backdrop-blur-xs transition-opacity duration-200">
			{/* Drawer Backdrop click */}
			<div className="flex-1" onClick={onClose} />

			{/* Slide-over Drawer Panel */}
			<div className="slide-in-from-right relative flex h-full w-full max-w-2xl animate-in flex-col overflow-y-auto border-hairline border-l bg-canvas shadow-elevation-4 duration-200">
				{/* Top Bar */}
				<div className="sticky top-0 z-10 flex items-center justify-between border-hairline-soft border-b bg-canvas/90 px-6 py-4 backdrop-blur-md">
					<div className="flex items-center gap-2">
						<span className="badge-tag-purple">Task Details</span>
						{card.columnId && (
							<span className="font-medium text-slate text-xs">
								in{" "}
								{columns.find((c) => c.id === card.columnId)?.title || "Column"}
							</span>
						)}
					</div>

					<div className="flex items-center gap-2">
						<AlertDialog
							onOpenChange={setIsDeleteDialogOpen}
							open={isDeleteDialogOpen}
						>
							<AlertDialogTrigger
								render={
									<Button size="sm" variant="destructive">
										<Trash2 className="size-3.5" />
										<span>Delete</span>
									</Button>
								}
							/>
							<AlertDialogPopup className="max-w-md">
								<AlertDialogHeader>
									<AlertDialogTitle>Delete task card?</AlertDialogTitle>
									<AlertDialogDescription>
										Are you sure you want to delete{" "}
										<span className="font-semibold text-ink dark:text-white">
											&ldquo;{card.title}&rdquo;
										</span>
										? This action cannot be undone and will permanently remove
										this card.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>Cancel</AlertDialogCancel>
									<AlertDialogAction
										onClick={() => {
											deleteCardMutation.mutate({ id: card.id });
										}}
									>
										Delete card
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogPopup>
						</AlertDialog>
						<button
							className="rounded-full p-1.5 text-slate transition-colors hover:bg-surface hover:text-ink"
							onClick={onClose}
							type="button"
						>
							<X className="size-5" />
						</button>
					</div>
				</div>

				{/* Drawer Body */}
				<div className="flex-1 space-y-8 p-6">
					{/* Card Title Input */}
					<div>
						<input
							className="w-full rounded-lg border-transparent px-2 py-1 font-bold text-ink text-xl outline-none hover:border-hairline focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
							onBlur={handleTitleBlur}
							onChange={(e) => setTitle(e.target.value)}
							placeholder="Card title..."
							type="text"
							value={title}
						/>
					</div>

					{/* Meta Attributes Grid (Priority, Story Points, Due Date) */}
					<div className="grid grid-cols-2 gap-4 rounded-xl border border-hairline-soft bg-surface-soft p-4 sm:grid-cols-3">
						{/* Priority Selector */}
						<div>
							<label className="mb-1.5 block font-semibold text-slate text-xs">
								Priority
							</label>
							<div className="flex flex-wrap gap-1">
								{(["low", "medium", "high", "urgent"] as const).map((p) => (
									<button
										className={`rounded-full px-2.5 py-1 font-semibold text-xs capitalize transition-all ${
											priority === p
												? "bg-primary text-white shadow-xs"
												: "bg-surface text-charcoal hover:bg-hairline"
										}`}
										key={p}
										onClick={() => handlePriorityChange(p)}
										type="button"
									>
										{p}
									</button>
								))}
							</div>
						</div>

						{/* Story Points (Fibonacci) */}
						<div>
							<label className="mb-1.5 block font-semibold text-slate text-xs">
								Story Points (Fibonacci)
							</label>
							<div className="flex flex-wrap gap-1">
								{[1, 2, 3, 5, 8, 13, 21].map((sp) => (
									<button
										className={`size-7 rounded-md font-semibold text-xs transition-all ${
											storyPoints === sp
												? "bg-brand-blue text-white shadow-xs"
												: "bg-surface text-charcoal hover:bg-hairline"
										}`}
										key={sp}
										onClick={() =>
											handleStoryPointsChange(
												storyPoints === sp ? undefined : sp
											)
										}
										type="button"
									>
										{sp}
									</button>
								))}
							</div>
						</div>

						{/* Due Date Display */}
						<div>
							<label className="mb-1.5 block font-semibold text-slate text-xs">
								Due Date
							</label>
							<input
								className="w-full rounded-md border border-hairline bg-white px-2.5 py-1 text-charcoal text-xs focus:border-brand-blue focus:outline-none"
								onChange={(e) => {
									const dateVal = e.target.value
										? new Date(e.target.value).toISOString()
										: null;
									updateCardMutation.mutate({
										dueDate: dateVal,
										id: card.id,
									});
								}}
								type="date"
								value={
									card.dueDate
										? new Date(card.dueDate).toISOString().split("T")[0]
										: ""
								}
							/>
						</div>
					</div>

					{/* Assignees Section */}
					<div>
						<div className="mb-2 flex items-center justify-between">
							<h4 className="flex items-center gap-1.5 font-semibold text-charcoal text-sm">
								<Users className="size-4 text-slate" />
								<span>Assignees</span>
							</h4>
						</div>
						<div className="flex flex-wrap gap-1.5">
							{workspaceMembers.map((member) => {
								const isAssigned = (card.assignees || []).some(
									(a) => a.id === member.id
								);
								return (
									<button
										className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all ${
											isAssigned
												? "border-brand-blue bg-blue-50 font-medium text-brand-blue shadow-2xs"
												: "border-hairline bg-surface text-slate hover:bg-hairline"
										}`}
										key={member.id}
										onClick={() => toggleAssignee(member.id)}
										type="button"
									>
										<Avatar
											fallback={member.name}
											size="xs"
											src={member.image}
										/>
										<span>{member.name}</span>
									</button>
								);
							})}
						</div>
					</div>

					{/* Labels Section */}
					<div>
						<div className="mb-2 flex items-center justify-between">
							<h4 className="flex items-center gap-1.5 font-semibold text-charcoal text-sm">
								<Tag className="size-4 text-slate" />
								<span>Labels</span>
							</h4>
						</div>
						<div className="flex flex-wrap gap-1.5">
							{boardLabels.map((lbl) => {
								const isAttached = (card.labels || []).some(
									(l) => l.id === lbl.id
								);
								return (
									<button
										className={`rounded-full border px-3 py-1 font-semibold text-xs transition-all ${
											isAttached
												? "ring-1 ring-offset-1"
												: "border-hairline bg-surface text-slate hover:bg-hairline"
										}`}
										key={lbl.id}
										onClick={() => toggleLabel(lbl.id)}
										style={{
											backgroundColor: isAttached
												? `${lbl.colorHex}25`
												: undefined,
											borderColor: isAttached ? lbl.colorHex : undefined,
											color: isAttached ? lbl.colorHex : undefined,
										}}
										type="button"
									>
										{lbl.name}
									</button>
								);
							})}
						</div>
					</div>

					{/* Markdown Description */}
					<div>
						<h4 className="mb-2 flex items-center gap-1.5 font-semibold text-charcoal text-sm">
							<AlignLeft className="size-4 text-slate" />
							<span>Description</span>
						</h4>
						<Textarea
							className="rounded-xl p-3.5"
							onBlur={handleDescriptionBlur}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Add formatted Markdown acceptance criteria or implementation details..."
							rows={4}
							value={description}
						/>
					</div>

					{/* Checklists & Subtasks */}
					<div>
						<div className="mb-3 flex items-center justify-between">
							<h4 className="flex items-center gap-1.5 font-semibold text-charcoal text-sm">
								<CheckSquare className="size-4 text-slate" />
								<span>Checklists & Definition of Done</span>
							</h4>
							{!isAddingChecklist && (
								<Button
									onClick={() => setIsAddingChecklist(true)}
									size="sm"
									variant="outline"
								>
									<Plus className="size-3.5" />
									<span>Add Checklist</span>
								</Button>
							)}
						</div>

						{isAddingChecklist && (
							<form
								className="mb-4 flex items-center gap-2 rounded-xl border border-hairline bg-surface-soft p-3"
								onSubmit={handleCreateChecklist}
							>
								<Input
									autoFocus
									className="flex-1 bg-white text-xs"
									onChange={(e) => setNewChecklistTitle(e.target.value)}
									placeholder="Checklist title (e.g. Acceptance Criteria)..."
									value={newChecklistTitle}
								/>
								<Button size="sm" type="submit" variant="primary">
									Create
								</Button>
								<Button
									onClick={() => setIsAddingChecklist(false)}
									size="sm"
									type="button"
									variant="ghost"
								>
									Cancel
								</Button>
							</form>
						)}

						{card.checklists && card.checklists.length > 0 ? (
							<div className="space-y-4">
								{card.checklists.map((cl) => {
									const total = cl.items?.length || 0;
									const completed =
										cl.items?.filter((i) => i.isCompleted).length || 0;
									const pct =
										total > 0 ? Math.round((completed / total) * 100) : 0;

									return (
										<div
											className="rounded-xl border border-hairline bg-surface-soft p-4"
											key={cl.id}
										>
											<div className="mb-2 flex items-center justify-between">
												<h5 className="font-semibold text-charcoal text-sm">
													{cl.title}
												</h5>
												<div className="flex items-center gap-2">
													<span className="font-medium text-slate text-xs">
														{completed}/{total} ({pct}%)
													</span>
													<button
														aria-label="Delete checklist"
														className="text-steel transition-colors hover:text-rose-600"
														onClick={() =>
															setDeletingChecklist({
																id: cl.id,
																title: cl.title,
															})
														}
														type="button"
													>
														<Trash2 className="size-3.5" />
													</button>
												</div>
											</div>

											{/* Progress bar */}
											<div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
												<div
													className="h-full bg-emerald-500 transition-all duration-300"
													style={{ width: `${pct}%` }}
												/>
											</div>

											{/* Checklist Items */}
											<div className="space-y-2">
												{cl.items &&
													cl.items.map((item) => (
														<div
															className="flex items-center gap-2.5 rounded-lg bg-white px-3 py-2 text-xs shadow-2xs"
															key={item.id}
														>
															<input
																checked={item.isCompleted}
																className="size-4 cursor-pointer rounded border-hairline-strong text-brand-blue focus:ring-brand-blue"
																onChange={(e) =>
																	updateChecklistItemMutation.mutate({
																		id: item.id,
																		isCompleted: e.target.checked,
																	})
																}
																type="checkbox"
															/>
															<span
																className={`flex-1 ${
																	item.isCompleted
																		? "text-slate line-through opacity-60"
																		: "font-medium text-ink"
																}`}
															>
																{item.content}
															</span>
														</div>
													))}
											</div>

											{/* Add Item form */}
											<div className="mt-3 flex items-center gap-2">
												<Input
													className="bg-white text-xs"
													onChange={(e) =>
														setNewItemText((prev) => ({
															...prev,
															[cl.id]: e.target.value,
														}))
													}
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault();
															handleAddItem(cl.id);
														}
													}}
													placeholder="Add checklist item..."
													value={newItemText[cl.id] || ""}
												/>
												<Button
													onClick={() => handleAddItem(cl.id)}
													size="sm"
													variant="secondary"
												>
													Add
												</Button>
											</div>
										</div>
									);
								})}
							</div>
						) : (
							<p className="text-slate text-xs">No checklists added yet.</p>
						)}

						{/* Checklist Deletion Confirmation Dialog */}
						<AlertDialog
							onOpenChange={(open) => {
								if (!open) {
									setDeletingChecklist(null);
								}
							}}
							open={deletingChecklist !== null}
						>
							<AlertDialogPopup className="max-w-md">
								<AlertDialogHeader>
									<AlertDialogTitle>Delete checklist?</AlertDialogTitle>
									<AlertDialogDescription>
										Are you sure you want to delete{" "}
										<span className="font-semibold text-ink dark:text-white">
											&ldquo;{deletingChecklist?.title}&rdquo;
										</span>
										? All items inside this checklist will be permanently
										removed.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>Cancel</AlertDialogCancel>
									<AlertDialogAction
										onClick={() => {
											if (deletingChecklist) {
												deleteChecklistMutation.mutate({
													id: deletingChecklist.id,
												});
												setDeletingChecklist(null);
											}
										}}
									>
										Delete checklist
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogPopup>
						</AlertDialog>
					</div>

					{/* Activity & Comments Feed */}
					<div className="border-hairline border-t pt-6">
						<h4 className="mb-4 flex items-center gap-1.5 font-semibold text-charcoal text-sm">
							<MessageSquare className="size-4 text-slate" />
							<span>Comments & Activity History</span>
						</h4>

						{/* Comment Form */}
						<form className="mb-6 flex gap-2" onSubmit={handleAddComment}>
							<Input
								className="flex-1 text-xs"
								onChange={(e) => setCommentText(e.target.value)}
								placeholder="Write a comment with @mention..."
								value={commentText}
							/>
							<Button size="sm" type="submit" variant="primary">
								<Send className="size-3.5" />
								<span>Post</span>
							</Button>
						</form>

						{/* Activity Timeline Stream */}
						<div className="space-y-3">
							{activitiesQuery.data && activitiesQuery.data.length > 0 ? (
								activitiesQuery.data.map((act) => (
									<div
										className="flex items-start gap-3 rounded-xl border border-hairline-soft bg-surface-soft p-3 text-xs"
										key={act.id}
									>
										<Avatar
											fallback={act.user.name}
											size="xs"
											src={act.user.image}
										/>
										<div className="flex-1">
											<div className="flex items-center justify-between">
												<span className="font-semibold text-ink">
													{act.user.name}
												</span>
												<span className="flex items-center gap-1 text-[10px] text-steel">
													<Clock className="size-3" />
													{new Date(act.createdAt).toLocaleTimeString([], {
														hour: "2-digit",
														minute: "2-digit",
													})}
												</span>
											</div>
											<div className="mt-1 text-charcoal">
												{act.type === "comment" && (
													<p className="rounded-lg bg-white p-2 text-ink shadow-2xs">
														{(act.data as any)?.comment}
													</p>
												)}
												{act.type === "status_change" && (
													<p className="text-slate">
														Moved card from{" "}
														<span className="font-semibold text-ink">
															{(act.data as any)?.fromColumn}
														</span>{" "}
														to{" "}
														<span className="font-semibold text-ink">
															{(act.data as any)?.toColumn}
														</span>
													</p>
												)}
												{act.type === "assignment" && (
													<p className="text-slate">Updated assignees</p>
												)}
												{act.type === "edit" && (
													<p className="text-slate">Updated card details</p>
												)}
											</div>
										</div>
									</div>
								))
							) : (
								<p className="text-slate text-xs">No activity logged yet.</p>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
