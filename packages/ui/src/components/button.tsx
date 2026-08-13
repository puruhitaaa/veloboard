import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@veloboard/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
	"group/button inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-full border border-transparent bg-clip-padding font-medium text-sm outline-none transition-all focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
	{
		defaultVariants: {
			size: "default",
			variant: "default",
		},
		variants: {
			size: {
				default: "h-10 gap-2 px-5 py-2 text-sm",
				icon: "size-9 rounded-full",
				"icon-lg": "size-11 rounded-full",
				"icon-sm": "size-7 rounded-full [&_svg:not([class*='size-'])]:size-3.5",
				"icon-xs": "size-6 rounded-full [&_svg:not([class*='size-'])]:size-3",
				lg: "h-11 gap-2 px-6 font-medium text-sm",
				sm: "h-8 gap-1.5 px-3.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
				xl: "h-12 gap-2.5 px-8 text-base",
				xs: "h-6 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
			},
			variant: {
				blue: "bg-brand-blue font-medium text-white hover:bg-blue-pressed active:bg-blue-pressed",
				default:
					"bg-primary text-primary-foreground hover:bg-primary/90 active:bg-charcoal",
				destructive:
					"bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 dark:hover:bg-destructive/30",
				ghost:
					"rounded-md bg-transparent text-ink hover:bg-surface aria-expanded:bg-surface dark:text-foreground dark:hover:bg-muted/50",
				iconCircular:
					"size-9 rounded-full border border-hairline bg-canvas p-0 text-ink hover:bg-surface",
				link: "h-auto rounded-none p-0 text-brand-blue underline-offset-4 hover:underline",
				onDark: "bg-on-dark text-primary hover:opacity-90 active:opacity-80",
				outline:
					"border-hairline-strong bg-transparent text-ink hover:bg-surface aria-expanded:bg-surface dark:border-hairline dark:text-foreground",
				outlineOnDark:
					"border-white/30 bg-transparent text-white hover:border-white/60 hover:bg-white/10 hover:text-white",
				primary:
					"bg-primary text-primary-foreground hover:bg-primary/90 active:bg-charcoal",
				secondary:
					"border border-hairline-strong bg-transparent text-ink hover:bg-surface aria-expanded:bg-surface dark:border-hairline dark:text-foreground",
				yellow:
					"bg-brand-yellow font-medium text-primary hover:bg-brand-yellow-deep active:bg-brand-yellow-deep",
			},
		},
	}
);

function Button({
	className,
	variant = "default",
	size = "default",
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			className={cn(buttonVariants({ className, size, variant }))}
			data-slot="button"
			{...props}
		/>
	);
}

export { Button, buttonVariants };
