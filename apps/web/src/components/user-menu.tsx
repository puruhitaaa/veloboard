import { Link, useNavigate } from "@tanstack/react-router";
import { Avatar } from "@veloboard/ui/components/avatar";
import { Button } from "@veloboard/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@veloboard/ui/components/dropdown-menu";
import { Skeleton } from "@veloboard/ui/components/skeleton";
import { LogOut } from "lucide-react";
import { useCallback } from "react";

import { authClient } from "@/lib/auth-client";

export default function UserMenu() {
	const navigate = useNavigate();
	const { data: session, isPending } = authClient.useSession();

	const handleSignOut = useCallback(() => {
		authClient.signOut({
			fetchOptions: {
				onSuccess: () => {
					navigate({
						to: "/",
					});
				},
			},
		});
	}, [navigate]);

	if (isPending) {
		return <Skeleton className="h-9 w-24 rounded-full" />;
	}

	if (!session) {
		return (
			<Link to="/login">
				<Button className="rounded-full px-5 font-medium shadow-xs" size="sm">
					Sign In
				</Button>
			</Link>
		);
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<button
						className="flex cursor-pointer items-center gap-2 rounded-full border border-hairline bg-canvas py-1 pr-3 pl-1 text-ink text-sm shadow-elevation-1 transition-all hover:border-hairline-strong hover:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
						type="button"
					/>
				}
			>
				<Avatar
					alt={session.user.name}
					fallback={session.user.name}
					size="xs"
					src={session.user.image}
				/>
				<span className="max-w-[140px] truncate font-medium text-xs">
					{session.user.name}
				</span>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-56 bg-card">
				<DropdownMenuGroup>
					<DropdownMenuLabel className="font-normal">
						<div className="flex flex-col space-y-1">
							<p className="font-semibold text-ink text-sm leading-none">
								{session.user.name}
							</p>
							<p className="truncate text-slate text-xs leading-none">
								{session.user.email}
							</p>
						</div>
					</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuItem onClick={handleSignOut} variant="destructive">
						<LogOut className="size-4" />
						<span>Sign Out</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
