import { Link } from "@tanstack/react-router";

import UserMenu from "./user-menu";

export default function Header() {
	const links = [
		{ label: "Home", to: "/" },
		{ label: "Dashboard", to: "/dashboard" },
	] as const;

	return (
		<header className="sticky top-0 z-40 w-full border-hairline-soft border-b bg-canvas">
			<div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
				<div className="flex items-center gap-8">
					<Link className="flex items-center gap-2" to="/">
						<span className="flex h-8 items-center justify-center rounded-md bg-brand-yellow px-2.5 font-bold text-ink-deep tracking-tight">
							VB
						</span>
						<span className="font-medium text-ink text-lg tracking-tight">
							VeloBoard
						</span>
					</Link>

					<nav className="flex items-center gap-6">
						{links.map(({ to, label }) => (
							<Link
								className="font-medium text-slate text-sm transition-colors hover:text-ink [&.active]:text-ink"
								key={to}
								to={to}
							>
								{label}
							</Link>
						))}
					</nav>
				</div>

				<div className="flex items-center gap-3">
					<UserMenu />
				</div>
			</div>
		</header>
	);
}
