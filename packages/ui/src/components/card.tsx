import { cn } from "@veloboard/ui/lib/utils";
import type * as React from "react";

function Card({
	className,
	size = "default",
	variant = "default",
	...props
}: React.ComponentProps<"div"> & {
	size?: "default" | "sm" | "feature";
	variant?: "default" | "yellow" | "coral" | "teal" | "rose" | "story";
}) {
	const variantStyles = {
		coral: "bg-coral-light text-ink-deep border-none",
		default: "bg-card text-card-foreground border border-hairline-soft",
		rose: "bg-rose-light text-ink-deep border-none",
		story: "bg-canvas text-ink border border-hairline-soft p-0 overflow-hidden",
		teal: "bg-teal-light text-ink-deep border-none",
		yellow: "bg-brand-yellow text-ink-deep border-none",
	};

	const sizeStyles = {
		default: "rounded-xl p-6 [--card-spacing:--spacing(6)]",
		feature: "rounded-xxxl p-8 [--card-spacing:--spacing(8)]",
		sm: "rounded-lg p-4 [--card-spacing:--spacing(4)]",
	};

	return (
		<div
			className={cn(
				"group/card flex flex-col gap-(--card-spacing) transition-shadow",
				sizeStyles[size],
				variantStyles[variant],
				className
			)}
			data-size={size}
			data-slot="card"
			data-variant={variant}
			{...props}
		/>
	);
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"group/card-header @container/card-header grid auto-rows-min items-start gap-1.5 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
				className
			)}
			data-slot="card-header"
			{...props}
		/>
	);
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"font-medium text-foreground text-lg tracking-tight group-data-[size=sm]/card:text-base",
				className
			)}
			data-slot="card-title"
			{...props}
		/>
	);
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn("text-muted-foreground text-sm", className)}
			data-slot="card-description"
			{...props}
		/>
	);
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"col-start-2 row-span-2 row-start-1 self-start justify-self-end",
				className
			)}
			data-slot="card-action"
			{...props}
		/>
	);
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
	return <div className={cn(className)} data-slot="card-content" {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn("flex items-center pt-2", className)}
			data-slot="card-footer"
			{...props}
		/>
	);
}

export {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
};
