import { cn } from "@veloboard/ui/lib/utils";
import * as React from "react";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
	alt?: string;
	fallback?: string;
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	src?: string | null;
}

const sizeClasses = {
	lg: "size-11 text-base",
	md: "size-9 text-sm",
	sm: "size-8 text-xs",
	xl: "size-14 text-lg",
	xs: "size-6 text-[10px]",
};

export function Avatar({
	src,
	alt = "",
	fallback,
	size = "md",
	className,
	...props
}: AvatarProps) {
	const [imageError, setImageError] = React.useState(false);

	const initials = fallback
		? fallback
				.split(" ")
				.map((n) => n[0])
				.join("")
				.toUpperCase()
				.slice(0, 2)
		: alt
			? alt
					.split(" ")
					.map((n) => n[0])
					.join("")
					.toUpperCase()
					.slice(0, 2)
			: "?";

	return (
		<div
			className={cn(
				"relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full border border-hairline bg-surface-soft font-medium text-charcoal shadow-xs",
				sizeClasses[size],
				className
			)}
			{...props}
		>
			{src && !imageError ? (
				<img
					alt={alt}
					className="aspect-square size-full object-cover"
					onError={() => setImageError(true)}
					src={src}
				/>
			) : (
				<span>{initials}</span>
			)}
		</div>
	);
}
