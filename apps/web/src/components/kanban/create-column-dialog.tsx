import { Button } from "@veloboard/ui/components/button";
import {
	Dialog,
	DialogFooter,
	DialogHeader,
	DialogPopup,
	DialogTitle,
} from "@veloboard/ui/components/dialog";
import { Input } from "@veloboard/ui/components/input";
import type React from "react";
import { useState } from "react";

interface CreateColumnDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (data: { title: string; wipLimit: number; color?: string }) => void;
}

const COLORS = [
	{ bg: "bg-slate-400", id: "slate" },
	{ bg: "bg-brand-blue", id: "blue" },
	{ bg: "bg-amber-500", id: "amber" },
	{ bg: "bg-purple-500", id: "purple" },
	{ bg: "bg-emerald-500", id: "emerald" },
];

export function CreateColumnDialog({
	isOpen,
	onClose,
	onSubmit,
}: CreateColumnDialogProps) {
	const [title, setTitle] = useState("");
	const [wipLimit, setWipLimit] = useState(0);
	const [color, setColor] = useState("slate");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim()) {
			return;
		}
		onSubmit({ color, title: title.trim(), wipLimit });
		setTitle("");
		setWipLimit(0);
		setColor("slate");
		onClose();
	};

	return (
		<Dialog onOpenChange={(open) => !open && onClose()} open={isOpen}>
			<DialogPopup className="max-w-md">
				<DialogHeader>
					<DialogTitle>Add Workflow Column</DialogTitle>
				</DialogHeader>

				<form className="mt-4 space-y-4" onSubmit={handleSubmit}>
					<div>
						<label className="mb-1 block font-semibold text-charcoal text-xs">
							Column Title
						</label>
						<Input
							autoFocus
							onChange={(e) => setTitle(e.target.value)}
							placeholder="e.g. QA Verification, Deploy Ready"
							required
							value={title}
						/>
					</div>

					<div>
						<label className="mb-1 block font-semibold text-charcoal text-xs">
							WIP (Work In Progress) Limit
						</label>
						<Input
							min={0}
							onChange={(e) =>
								setWipLimit(Number.parseInt(e.target.value) || 0)
							}
							type="number"
							value={wipLimit}
						/>
						<p className="mt-1 text-[11px] text-slate">
							Set to 0 for unlimited cards.
						</p>
					</div>

					<div>
						<label className="mb-1.5 block font-semibold text-charcoal text-xs">
							Column Color Accent
						</label>
						<div className="flex items-center gap-2">
							{COLORS.map((c) => (
								<button
									className={`size-6 rounded-full ${c.bg} transition-transform ${
										color === c.id
											? "scale-125 ring-2 ring-primary ring-offset-2"
											: "hover:scale-110"
									}`}
									key={c.id}
									onClick={() => setColor(c.id)}
									type="button"
								/>
							))}
						</div>
					</div>

					<DialogFooter>
						<Button onClick={onClose} type="button" variant="ghost">
							Cancel
						</Button>
						<Button type="submit" variant="primary">
							Create Column
						</Button>
					</DialogFooter>
				</form>
			</DialogPopup>
		</Dialog>
	);
}
