import {
	Dialog,
	DialogHeader,
	DialogPopup,
	DialogTitle,
} from "@veloboard/ui/components/dialog";
import { Keyboard } from "lucide-react";

interface HotkeysDialogProps {
	isOpen: boolean;
	onClose: () => void;
}

const SHORTCUTS = [
	{ description: "Quickly create a new card in first column", key: "c" },
	{ description: "Assign currently open card to me", key: "Space" },
	{ description: "Focus agile search and filter bar", key: "/" },
	{ description: "Close modal / card drawer / dismiss input", key: "Esc" },
	{ description: "Open this keyboard shortcuts cheat sheet", key: "?" },
];

export function HotkeysDialog({ isOpen, onClose }: HotkeysDialogProps) {
	return (
		<Dialog onOpenChange={(open) => !open && onClose()} open={isOpen}>
			<DialogPopup className="max-w-md">
				<DialogHeader>
					<div className="flex items-center gap-2">
						<Keyboard className="size-5 text-brand-blue" />
						<DialogTitle>Keyboard Shortcuts</DialogTitle>
					</div>
				</DialogHeader>

				<div className="mt-4 space-y-2.5">
					{SHORTCUTS.map((s) => (
						<div
							className="flex items-center justify-between rounded-xl border border-hairline-soft bg-surface-soft px-3.5 py-2.5 text-xs"
							key={s.key}
						>
							<span className="text-charcoal">{s.description}</span>
							<kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-hairline-strong bg-white px-2 font-mono font-semibold text-[11px] text-ink shadow-2xs">
								{s.key}
							</kbd>
						</div>
					))}
				</div>
			</DialogPopup>
		</Dialog>
	);
}
