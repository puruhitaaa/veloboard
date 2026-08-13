import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Toaster } from "@veloboard/ui/components/sonner";

import type { orpc } from "@/utils/orpc";

import Header from "../components/header";

import appCss from "../index.css?url";
export interface RouterAppContext {
	orpc: typeof orpc;
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
	component: RootDocument,
	head: () => ({
		links: [
			{
				href: "https://fonts.googleapis.com",
				rel: "preconnect",
			},
			{
				crossOrigin: "anonymous",
				href: "https://fonts.gstatic.com",
				rel: "preconnect",
			},
			{
				href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap",
				rel: "stylesheet",
			},
			{
				href: appCss,
				rel: "stylesheet",
			},
		],
		meta: [
			{
				charSet: "utf-8",
			},
			{
				content: "width=device-width, initial-scale=1",
				name: "viewport",
			},
			{
				title: "VeloBoard - Real-Time Agile Kanban Platform",
			},
		],
	}),
});

function RootDocument() {
	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			<body className="min-h-screen bg-canvas font-sans text-ink antialiased">
				<a
					className="sr-only font-medium text-sm text-white shadow-elevation-3 focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink-deep focus:px-4 focus:py-2 focus:outline-none focus:ring-2 focus:ring-brand-blue"
					href="#main-content"
				>
					Skip to main content
				</a>
				<div className="grid min-h-screen grid-rows-[auto_1fr]">
					<Header />
					<main className="flex min-w-0 flex-col" id="main-content">
						<Outlet />
					</main>
				</div>
				<Toaster richColors />
				{import.meta.env.DEV ? (
					<>
						<TanStackRouterDevtools position="bottom-left" />
						<ReactQueryDevtools
							buttonPosition="bottom-right"
							position="bottom"
						/>
					</>
				) : null}
				<Scripts />
			</body>
		</html>
	);
}
