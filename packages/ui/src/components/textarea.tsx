import { cn } from "@veloboard/ui/lib/utils";
import type * as React from "react";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return (
		<textarea
			className={cn(
				"field-sizing-content flex max-h-80 min-h-20 w-full resize-none overflow-y-auto rounded-md border border-hairline-strong bg-canvas px-4 py-3 text-ink text-sm outline-none transition-colors placeholder:font-normal placeholder:text-slate focus-visible:border-2 focus-visible:border-brand-blue focus-visible:ring-0 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 dark:border-hairline dark:bg-canvas/10 dark:text-foreground dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:disabled:bg-muted/80 dark:placeholder:text-steel",
				className
			)}
			data-slot="textarea"
			{...props}
		/>
	);
}

export { Textarea };
