import { Link } from "@tanstack/react-router";
import { Menu, Search, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { QuickJumpDialog } from "./quick-jump-dialog";
import UserMenu from "./user-menu";

export default function Header() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [quickJumpOpen, setQuickJumpOpen] = useState(false);

	const toggleMobileMenu = useCallback(() => {
		setMobileMenuOpen((prev) => !prev);
	}, []);

	const closeMobileMenu = useCallback(() => {
		setMobileMenuOpen(false);
	}, []);

	const openQuickJump = useCallback(() => {
		setQuickJumpOpen(true);
	}, []);

	// Global Cmd+K / Ctrl+K keyboard shortcut
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setQuickJumpOpen((prev) => !prev);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	const handleMobileQuickJump = useCallback(() => {
		setMobileMenuOpen(false);
		setQuickJumpOpen(true);
	}, []);

	const links = [
		{ label: "Home", to: "/" },
		{ label: "Dashboard", to: "/dashboard" },
	] as const;

	return (
		<>
			<header className="sticky top-0 z-40 w-full border-hairline-soft border-b bg-canvas/95 backdrop-blur-xs">
				<div className="mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8">
					<div className="flex items-center gap-6 lg:gap-8">
						<Link
							className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
							to="/"
						>
							<span className="flex h-8 items-center justify-center rounded-md bg-brand-yellow px-2.5 font-bold text-ink-deep text-sm tracking-tight shadow-xs">
								VB
							</span>
							<span className="font-semibold text-ink text-lg tracking-tight">
								VeloBoard
							</span>
						</Link>

						{/* Live real-time sync pulse badge */}
						<div className="hidden items-center gap-1.5 rounded-full border border-hairline-soft bg-surface-soft px-2.5 py-0.5 font-medium text-[11px] text-slate sm:inline-flex">
							<span className="relative flex h-2 w-2">
								<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-accent opacity-75" />
								<span className="relative inline-flex h-2 w-2 rounded-full bg-success-accent" />
							</span>
							<span>Live</span>
						</div>

						{/* Desktop navigation */}
						<nav className="hidden items-center gap-1 md:flex">
							{links.map(({ to, label }) => (
								<Link
									className="rounded-full px-3.5 py-1.5 font-medium text-slate text-sm transition-colors hover:bg-surface hover:text-ink [&.active]:bg-surface-soft [&.active]:font-semibold [&.active]:text-ink"
									key={to}
									to={to}
								>
									{label}
								</Link>
							))}
						</nav>
					</div>

					<div className="flex items-center gap-2 sm:gap-3">
						{/* Power user quick switcher trigger */}
						<button
							className="hidden cursor-pointer items-center gap-2 rounded-full border border-hairline bg-surface-soft/60 px-3 py-1.5 text-slate text-xs transition-colors hover:border-hairline-strong hover:bg-surface hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand-blue lg:flex"
							onClick={openQuickJump}
							type="button"
						>
							<Search className="size-3.5 text-steel" />
							<span>Quick jump</span>
							<kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-slate">
								⌘K
							</kbd>
						</button>

						<UserMenu />

						{/* Mobile Menu Toggle Button */}
						<button
							aria-expanded={mobileMenuOpen}
							aria-label="Toggle navigation menu"
							className="flex items-center justify-center rounded-lg p-2 text-slate hover:bg-surface hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand-blue md:hidden"
							onClick={toggleMobileMenu}
							type="button"
						>
							{mobileMenuOpen ? (
								<X className="size-5" />
							) : (
								<Menu className="size-5" />
							)}
						</button>
					</div>
				</div>

				{/* Mobile Collapsible Navigation Menu */}
				{mobileMenuOpen ? (
					<div className="fade-in-0 slide-in-from-top-2 animate-in border-hairline border-t bg-canvas px-4 pt-2 pb-4 shadow-elevation-2 duration-150 md:hidden">
						<nav className="flex flex-col gap-1">
							{links.map(({ to, label }) => (
								<Link
									className="rounded-lg px-3 py-2 font-medium text-slate text-sm transition-colors hover:bg-surface hover:text-ink [&.active]:bg-surface-soft [&.active]:font-semibold [&.active]:text-ink"
									key={to}
									onClick={closeMobileMenu}
									to={to}
								>
									{label}
								</Link>
							))}
							<button
								className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-slate text-sm transition-colors hover:bg-surface hover:text-ink"
								onClick={handleMobileQuickJump}
								type="button"
							>
								<Search className="size-4 text-steel" />
								<span>Search / Quick Jump</span>
								<kbd className="ml-auto rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-slate">
									⌘K
								</kbd>
							</button>
						</nav>
						<div className="mt-3 flex items-center justify-between border-hairline-soft border-t px-3 pt-3 text-slate text-xs">
							<span className="flex items-center gap-1.5 font-medium">
								<span className="relative flex h-2 w-2">
									<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-accent opacity-75" />
									<span className="relative inline-flex h-2 w-2 rounded-full bg-success-accent" />
								</span>
								Connected (Real-Time)
							</span>
						</div>
					</div>
				) : null}
			</header>

			<QuickJumpDialog isOpen={quickJumpOpen} onOpenChange={setQuickJumpOpen} />
		</>
	);
}
