import { cn } from "@veloboard/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

const badgeVariants = cva(
	"inline-flex select-none items-center font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
	{
		defaultVariants: {
			variant: "default",
		},
		variants: {
			variant: {
				coral: "badge-tag-coral",
				default:
					"rounded-full border border-hairline bg-surface px-2.5 py-0.5 text-charcoal text-xs",
				discount: "badge-discount",
				high: "rounded-full border border-orange-200 bg-orange-100 px-2.5 py-0.5 font-semibold text-orange-700 text-xs",
				low: "rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600 text-xs",
				medium:
					"rounded-full border border-blue-200 bg-blue-100 px-2.5 py-0.5 font-semibold text-blue-700 text-xs",
				promo: "badge-promo",
				purple: "badge-tag-purple",
				success: "badge-success",
				urgent:
					"rounded-full border border-red-200 bg-red-100 px-2.5 py-0.5 font-semibold text-red-700 text-xs",
				yellow: "badge-tag-yellow",
			},
		},
	}
);

export interface BadgeProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
	return (
		<div className={cn(badgeVariants({ variant }), className)} {...props} />
	);
}

export { Badge, badgeVariants };
