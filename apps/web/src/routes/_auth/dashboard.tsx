import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@veloboard/ui/components/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@veloboard/ui/components/card";
import {
	Dialog,
	DialogFooter,
	DialogHeader,
	DialogPopup,
	DialogTitle,
} from "@veloboard/ui/components/dialog";
import { Input } from "@veloboard/ui/components/input";
import {
	ArrowRight,
	Briefcase,
	FolderPlus,
	Kanban,
	Plus,
	UserPlus,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";
import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/_auth/dashboard")({
	component: RouteComponent,
});

function RouteComponent() {
	const { session } = Route.useRouteContext();
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
		null
	);
	const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
	const [isCreateWorkspaceOpen, setIsCreateWorkspaceOpen] = useState(false);
	const [isInviteOpen, setIsInviteOpen] = useState(false);

	const [newBoardTitle, setNewBoardTitle] = useState("");
	const [newBoardDesc, setNewBoardDesc] = useState("");

	const [newWorkspaceName, setNewWorkspaceName] = useState("");
	const [newWorkspaceSlug, setNewWorkspaceSlug] = useState("");

	const [inviteEmail, setInviteEmail] = useState("");
	const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">(
		"member"
	);

	// Fetch Workspaces
	const workspacesQuery = useQuery(orpc.workspaces.list.queryOptions());

	const currentWorkspaceId =
		selectedWorkspaceId || workspacesQuery.data?.[0]?.id;

	// Fetch Boards in current workspace
	const boardsQuery = useQuery({
		...orpc.boards.list.queryOptions({
			input: { workspaceId: currentWorkspaceId || "" },
		}),
		enabled: !!currentWorkspaceId,
	});

	// Mutations
	const createWorkspaceMutation = useMutation({
		...orpc.workspaces.create.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to create workspace");
		},
		onSuccess: (newWs) => {
			toast.success("Workspace created");
			queryClient.invalidateQueries({
				queryKey: orpc.workspaces.list.queryOptions().queryKey,
			});
			setSelectedWorkspaceId(newWs.id);
			setIsCreateWorkspaceOpen(false);
			setNewWorkspaceName("");
			setNewWorkspaceSlug("");
		},
	});

	const createBoardMutation = useMutation({
		...orpc.boards.create.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to create board");
		},
		onSuccess: (newBoard) => {
			toast.success("Board created with default Agile workflow");
			queryClient.invalidateQueries({
				queryKey: orpc.boards.list.queryOptions({
					input: { workspaceId: currentWorkspaceId! },
				}).queryKey,
			});
			setIsCreateBoardOpen(false);
			setNewBoardTitle("");
			setNewBoardDesc("");
			navigate({
				params: { boardId: newBoard.id },
				to: "/boards/$boardId",
			});
		},
	});

	const inviteMemberMutation = useMutation({
		...orpc.workspaces.addMember.mutationOptions(),
		onError: (err: any) => {
			toast.error(err.message || "Failed to invite teammate");
		},
		onSuccess: () => {
			toast.success("Teammate invited to workspace");
			setIsInviteOpen(false);
			setInviteEmail("");
		},
	});

	const handleCreateWorkspace = (e: React.FormEvent) => {
		e.preventDefault();
		if (!(newWorkspaceName.trim() && newWorkspaceSlug.trim())) {
			return;
		}
		createWorkspaceMutation.mutate({
			name: newWorkspaceName.trim(),
			slug: newWorkspaceSlug.trim().toLowerCase(),
		});
	};

	const handleCreateBoard = (e: React.FormEvent) => {
		e.preventDefault();
		if (!(newBoardTitle.trim() && currentWorkspaceId)) {
			return;
		}
		createBoardMutation.mutate({
			description: newBoardDesc.trim() || undefined,
			title: newBoardTitle.trim(),
			workspaceId: currentWorkspaceId,
		});
	};

	const handleInvite = (e: React.FormEvent) => {
		e.preventDefault();
		if (!(inviteEmail.trim() && currentWorkspaceId)) {
			return;
		}
		inviteMemberMutation.mutate({
			email: inviteEmail.trim(),
			role: inviteRole,
			workspaceId: currentWorkspaceId,
		});
	};

	return (
		<div className="mx-auto w-full max-w-6xl px-6 py-10">
			{/* Dashboard Top Header */}
			<div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
				<div>
					<div className="badge-tag-yellow mb-2 inline-flex">
						Agile Workspace
					</div>
					<h1 className="font-bold text-3xl text-ink tracking-tight">
						Welcome back, {session.data?.user.name}
					</h1>
					<p className="mt-1 text-slate text-sm">
						High-velocity Kanban boards, real-time sync, and sprint flow.
					</p>
				</div>

				<div className="flex items-center gap-3">
					<Button
						disabled={!currentWorkspaceId}
						onClick={() => setIsInviteOpen(true)}
						size="default"
						variant="secondary"
					>
						<UserPlus className="size-4" />
						<span>Invite Teammate</span>
					</Button>

					<Button
						disabled={!currentWorkspaceId}
						onClick={() => setIsCreateBoardOpen(true)}
						size="default"
						variant="primary"
					>
						<Plus className="size-4" />
						<span>New Board</span>
					</Button>
				</div>
			</div>

			{/* Workspace Selector Bar */}
			<div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-surface-soft p-3 shadow-elevation-1">
				<div className="flex items-center gap-2">
					<Briefcase className="size-4 text-slate" />
					<span className="font-semibold text-charcoal text-xs">
						Workspace:
					</span>
					<div className="flex flex-wrap items-center gap-1.5">
						{workspacesQuery.data?.map((ws) => (
							<button
								className={`rounded-full px-3 py-1 font-semibold text-xs transition-all ${
									currentWorkspaceId === ws.id
										? "bg-primary text-white shadow-xs"
										: "border border-hairline bg-canvas text-charcoal hover:bg-surface"
								}`}
								key={ws.id}
								onClick={() => setSelectedWorkspaceId(ws.id)}
								type="button"
							>
								{ws.name}
							</button>
						))}
					</div>
				</div>

				<Button
					onClick={() => setIsCreateWorkspaceOpen(true)}
					size="sm"
					variant="ghost"
				>
					<FolderPlus className="size-3.5 text-brand-blue" />
					<span>New Workspace</span>
				</Button>
			</div>

			{/* Active Boards Grid */}
			<div className="mb-12">
				<div className="mb-4 flex items-center justify-between">
					<h2 className="font-bold text-ink text-lg">Active Kanban Boards</h2>
					<span className="text-slate text-xs">
						{boardsQuery.data?.length || 0} boards in workspace
					</span>
				</div>

				{boardsQuery.isLoading ? (
					<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
						{[1, 2, 3].map((i) => (
							<div
								className="h-44 animate-pulse rounded-2xl border border-hairline bg-surface-soft"
								key={i}
							/>
						))}
					</div>
				) : boardsQuery.data && boardsQuery.data.length > 0 ? (
					<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
						{boardsQuery.data.map((b) => (
							<Link
								className="group"
								key={b.id}
								params={{ boardId: b.id }}
								to="/boards/$boardId"
							>
								<Card className="card-base h-full border border-hairline transition-all duration-200 hover:-translate-y-1 hover:border-hairline-strong hover:shadow-elevation-2">
									<CardHeader>
										<div className="flex items-center justify-between">
											<span className="badge-tag-purple">Sprint Flow</span>
											<span className="badge-success">Real-Time</span>
										</div>
										<CardTitle className="mt-2 font-semibold text-ink text-lg group-hover:text-brand-blue">
											{b.title}
										</CardTitle>
										<CardDescription className="line-clamp-2 text-slate text-xs">
											{b.description || "Active agile board with live sync."}
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="mt-4 flex items-center justify-between border-hairline-soft border-t pt-3 text-charcoal text-xs">
											<span className="text-slate">5 workflow columns</span>
											<span className="flex items-center gap-1 font-semibold text-brand-blue transition-transform group-hover:translate-x-1">
												Open Board <ArrowRight className="size-3.5" />
											</span>
										</div>
									</CardContent>
								</Card>
							</Link>
						))}

						{/* Quick Create Board Card */}
						<div
							className="flex h-full min-h-[180px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-hairline-strong border-dashed bg-transparent p-6 text-center transition-colors hover:border-brand-blue hover:bg-blue-50/20"
							onClick={() => setIsCreateBoardOpen(true)}
						>
							<div className="flex size-10 items-center justify-center rounded-full bg-surface text-slate group-hover:text-brand-blue">
								<Plus className="size-5" />
							</div>
							<p className="font-semibold text-charcoal text-sm">
								Create New Board
							</p>
							<p className="text-slate text-xs">
								Instant Lexorank drag-and-drop workflow
							</p>
						</div>
					</div>
				) : (
					<div className="rounded-2xl border border-hairline bg-surface-soft p-12 text-center">
						<Kanban className="mx-auto mb-3 size-10 text-steel" />
						<h3 className="font-semibold text-base text-ink">No boards yet</h3>
						<p className="mt-1 text-slate text-xs">
							Create your first sprint or Kanban board to start managing tasks.
						</p>
						<Button
							className="mt-4"
							onClick={() => setIsCreateBoardOpen(true)}
							size="sm"
							variant="primary"
						>
							<Plus className="size-4" />
							<span>Create Board</span>
						</Button>
					</div>
				)}
			</div>

			{/* Create Board Modal */}
			<Dialog
				onOpenChange={(open) => !open && setIsCreateBoardOpen(false)}
				open={isCreateBoardOpen}
			>
				<DialogPopup className="max-w-md">
					<DialogHeader>
						<DialogTitle>Create New Board</DialogTitle>
					</DialogHeader>

					<form className="mt-4 space-y-4" onSubmit={handleCreateBoard}>
						<div>
							<label className="mb-1 block font-semibold text-charcoal text-xs">
								Board Title
							</label>
							<Input
								autoFocus
								onChange={(e) => setNewBoardTitle(e.target.value)}
								placeholder="e.g. Sprint 24, Core Product Backlog"
								required
								value={newBoardTitle}
							/>
						</div>

						<div>
							<label className="mb-1 block font-semibold text-charcoal text-xs">
								Description (Optional)
							</label>
							<Input
								onChange={(e) => setNewBoardDesc(e.target.value)}
								placeholder="e.g. Daily standup and release tracking"
								value={newBoardDesc}
							/>
						</div>

						<DialogFooter>
							<Button
								onClick={() => setIsCreateBoardOpen(false)}
								type="button"
								variant="ghost"
							>
								Cancel
							</Button>
							<Button
								disabled={createBoardMutation.isPending}
								type="submit"
								variant="primary"
							>
								Create Board
							</Button>
						</DialogFooter>
					</form>
				</DialogPopup>
			</Dialog>

			{/* Create Workspace Modal */}
			<Dialog
				onOpenChange={(open) => !open && setIsCreateWorkspaceOpen(false)}
				open={isCreateWorkspaceOpen}
			>
				<DialogPopup className="max-w-md">
					<DialogHeader>
						<DialogTitle>Create New Workspace</DialogTitle>
					</DialogHeader>

					<form className="mt-4 space-y-4" onSubmit={handleCreateWorkspace}>
						<div>
							<label className="mb-1 block font-semibold text-charcoal text-xs">
								Workspace Name
							</label>
							<Input
								autoFocus
								onChange={(e) => {
									setNewWorkspaceName(e.target.value);
									setNewWorkspaceSlug(
										e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-")
									);
								}}
								placeholder="e.g. Engineering Team"
								required
								value={newWorkspaceName}
							/>
						</div>

						<div>
							<label className="mb-1 block font-semibold text-charcoal text-xs">
								Slug
							</label>
							<Input
								onChange={(e) => setNewWorkspaceSlug(e.target.value)}
								placeholder="engineering-team"
								required
								value={newWorkspaceSlug}
							/>
						</div>

						<DialogFooter>
							<Button
								onClick={() => setIsCreateWorkspaceOpen(false)}
								type="button"
								variant="ghost"
							>
								Cancel
							</Button>
							<Button
								disabled={createWorkspaceMutation.isPending}
								type="submit"
								variant="primary"
							>
								Create Workspace
							</Button>
						</DialogFooter>
					</form>
				</DialogPopup>
			</Dialog>

			{/* Invite Member Modal */}
			<Dialog
				onOpenChange={(open) => !open && setIsInviteOpen(false)}
				open={isInviteOpen}
			>
				<DialogPopup className="max-w-md">
					<DialogHeader>
						<DialogTitle>Invite Teammate to Workspace</DialogTitle>
					</DialogHeader>

					<form className="mt-4 space-y-4" onSubmit={handleInvite}>
						<div>
							<label className="mb-1 block font-semibold text-charcoal text-xs">
								User Email
							</label>
							<Input
								autoFocus
								onChange={(e) => setInviteEmail(e.target.value)}
								placeholder="teammate@company.com"
								required
								type="email"
								value={inviteEmail}
							/>
						</div>

						<div>
							<label className="mb-1 block font-semibold text-charcoal text-xs">
								Role
							</label>
							<div className="flex gap-2">
								{(["member", "admin", "viewer"] as const).map((r) => (
									<button
										className={`flex-1 rounded-lg border py-2 font-semibold text-xs capitalize transition-all ${
											inviteRole === r
												? "border-primary bg-primary text-white"
												: "border-hairline bg-surface text-charcoal hover:bg-hairline"
										}`}
										key={r}
										onClick={() => setInviteRole(r)}
										type="button"
									>
										{r}
									</button>
								))}
							</div>
						</div>

						<DialogFooter>
							<Button
								onClick={() => setIsInviteOpen(false)}
								type="button"
								variant="ghost"
							>
								Cancel
							</Button>
							<Button
								disabled={inviteMemberMutation.isPending}
								type="submit"
								variant="primary"
							>
								Send Invite
							</Button>
						</DialogFooter>
					</form>
				</DialogPopup>
			</Dialog>
		</div>
	);
}
