import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/login")({
	beforeLoad: async () => {
		const session = await authClient.getSession();
		if (session.data) {
			throw redirect({
				to: "/dashboard",
			});
		}
	},
	component: RouteComponent,
	ssr: false,
});

function RouteComponent() {
	const [showSignIn, setShowSignIn] = useState(true);
	const { data: session } = authClient.useSession();
	const navigate = Route.useNavigate();

	useEffect(() => {
		if (session) {
			navigate({ to: "/dashboard" });
		}
	}, [session, navigate]);

	const handleSwitchToSignIn = useCallback(() => {
		setShowSignIn(true);
	}, []);

	const handleSwitchToSignUp = useCallback(() => {
		setShowSignIn(false);
	}, []);

	return (
		<div className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center overflow-hidden bg-surface-soft/40 px-4 py-12 sm:px-6 lg:px-8">
			{/* Decorative Subtle Background Elements */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-brand-yellow/15 blur-3xl"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -right-20 -bottom-24 h-80 w-80 rounded-full bg-brand-teal/15 blur-3xl"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute top-1/3 -right-16 h-64 w-64 rounded-full bg-brand-coral/10 blur-3xl"
			/>

			{/* Main Auth Container */}
			<div className="relative z-10 w-full max-w-md">
				{/* Top Brand Header */}
				<div className="mb-6 flex flex-col items-center text-center">
					<Link
						className="group mb-4 flex items-center gap-2.5 transition-transform hover:scale-105"
						to="/"
					>
						<span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-yellow font-bold text-ink-deep text-lg tracking-tight shadow-sm">
							VB
						</span>
						<span className="font-semibold text-ink text-xl tracking-tight">
							VeloBoard
						</span>
					</Link>

					{/* Segmented Mode Switcher */}
					<div className="grid w-full grid-cols-2 rounded-full border border-hairline bg-surface p-1 text-xs shadow-inner">
						<button
							className={`flex cursor-pointer items-center justify-center rounded-full py-1.5 font-medium transition-all ${
								showSignIn
									? "bg-canvas text-ink shadow-elevation-1"
									: "text-slate hover:text-ink"
							}`}
							onClick={handleSwitchToSignIn}
							type="button"
						>
							Sign In
						</button>
						<button
							className={`flex cursor-pointer items-center justify-center rounded-full py-1.5 font-medium transition-all ${
								showSignIn
									? "text-slate hover:text-ink"
									: "bg-canvas text-ink shadow-elevation-1"
							}`}
							onClick={handleSwitchToSignUp}
							type="button"
						>
							Create Account
						</button>
					</div>
				</div>

				{/* Form Card */}
				<div className="rounded-2xl border border-hairline-soft bg-canvas p-6 shadow-elevation-2 sm:p-8">
					{showSignIn ? (
						<SignInForm onSwitchToSignUp={handleSwitchToSignUp} />
					) : (
						<SignUpForm onSwitchToSignIn={handleSwitchToSignIn} />
					)}
				</div>

				{/* Trust / Security Footer */}
				<div className="mt-6 text-center text-[11px] text-stone">
					<span>Protected by VeloBoard Real-Time Multi-Tenant Security</span>
				</div>
			</div>
		</div>
	);
}
