import { Button } from "@veloboard/ui/components/button";
import {
	Dialog,
	DialogFooter,
	DialogHeader,
	DialogPopup,
	DialogTitle,
} from "@veloboard/ui/components/dialog";
import { Input } from "@veloboard/ui/components/input";
import { Textarea } from "@veloboard/ui/components/textarea";
import type React from "react";
import { useEffect, useState } from "react";

interface EditBoardDialogProps {
	board: {
		description?: string | null;
		id: string;
		title: string;
	};
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (data: { description?: string; title: string }) => void;
}

export function EditBoardDialog({
	isOpen,
	onClose,
	onSubmit,
	board,
}: EditBoardDialogProps) {
	const [title, setTitle] = useState(board.title);
	const [description, setDescription] = useState(board.description || "");

	useEffect(() => {
		setTitle(board.title);
		setDescription(board.description || "");
	}, [board.title, board.description, isOpen]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim()) {
			return;
		}
		onSubmit({
			description: description.trim() || undefined,
			title: title.trim(),
		});
		onClose();
	};

	return (
		<Dialog onOpenChange={(open) => !open && onClose()} open={isOpen}>
			<DialogPopup className="max-w-md">
				<DialogHeader>
					<DialogTitle>Edit Board Details</DialogTitle>
				</DialogHeader>

				<form className="mt-4 space-y-4" onSubmit={handleSubmit}>
					<div>
						<label className="mb-1 block font-semibold text-charcoal text-xs">
							Board Title
						</label>
						<Input
							autoFocus
							onChange={(e) => setTitle(e.target.value)}
							placeholder="e.g. Agile Sprint Board"
							required
							value={title}
						/>
					</div>

					<div>
						<label className="mb-1 block font-semibold text-charcoal text-xs">
							Description (Optional)
						</label>
						<Textarea
							className="text-xs"
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Brief description or team goals..."
							rows={3}
							value={description}
						/>
					</div>

					<DialogFooter>
						<Button onClick={onClose} type="button" variant="ghost">
							Cancel
						</Button>
						<Button type="submit" variant="primary">
							Save Changes
						</Button>
					</DialogFooter>
				</form>
			</DialogPopup>
		</Dialog>
	);
}
