import { cn } from "@veloboard/ui/lib/utils";
import type * as React from "react";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<input
			className={cn(
				"flex h-11 w-full min-w-0 rounded-lg border border-hairline-strong bg-canvas px-3.5 py-2 text-ink text-sm outline-none transition-all placeholder:text-slate placeholder:font-normal focus-visible:border-2 focus-visible:border-brand-blue focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 dark:border-hairline dark:bg-canvas/10 dark:text-foreground dark:placeholder:text-steel dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:disabled:bg-muted/80",
				className
			)}
			data-slot="input"
			type={type}
			{...props}
		/>
	);
}

export { Input };
