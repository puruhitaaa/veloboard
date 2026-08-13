import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "@veloboard/ui/components/button";
import {
	ArrowRight,
	CheckCircle2,
	Flame,
	Layers,
	Radio,
	RotateCcw,
	Shield,
	Sparkles,
	Users,
	Zap,
} from "lucide-react";
import { type DragEvent, memo, useCallback, useState } from "react";

import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/")({
	component: HomeComponent,
});

interface DemoCard {
	id: string;
	title: string;
	description: string;
	sp: number;
	tag: string;
	tagType: "urgent" | "core" | "collab" | "verified";
	columnId: "backlog" | "in_progress" | "done";
}

const INITIAL_CARDS: DemoCard[] = [
	{
		id: "card-1",
		title: "Stripe subscription webhook ingestion",
		description: "Idempotent payment event handling with automated retries",
		sp: 5,
		tag: "Urgent",
		tagType: "urgent",
		columnId: "backlog",
	},
	{
		id: "card-2",
		title: "Lexorank fractional index reordering",
		description: "Zero database-lock card positioning under heavy load",
		sp: 3,
		tag: "Core Engine",
		tagType: "core",
		columnId: "backlog",
	},
	{
		id: "card-3",
		title: "WebSocket broadcast with optimistic sync",
		description: "Sub-16ms state synchronization across distributed clients",
		sp: 8,
		tag: "Real-Time",
		tagType: "collab",
		columnId: "in_progress",
	},
	{
		id: "card-4",
		title: "Multi-tenant RBAC & audit logging",
		description: "Workspace isolation boundaries and role inheritance rules",
		sp: 5,
		tag: "Security",
		tagType: "core",
		columnId: "in_progress",
	},
	{
		id: "card-5",
		title: "Redis Pub/Sub multi-region event bus",
		description: "Cross-node event distribution for zero-latency notifications",
		sp: 2,
		tag: "Verified",
		tagType: "verified",
		columnId: "done",
	},
];

const COLUMNS = [
	{ id: "backlog" as const, label: "BACKLOG", wipLimit: 5 },
	{ id: "in_progress" as const, label: "IN PROGRESS", wipLimit: 3 },
	{ id: "done" as const, label: "DONE", wipLimit: 15 },
];

function getColumnName(targetColumn: "backlog" | "in_progress" | "done") {
	if (targetColumn === "backlog") {
		return "Backlog";
	}
	if (targetColumn === "in_progress") {
		return "In Progress";
	}
	return "Done";
}

function CardTagBadge({ card }: { card: DemoCard }) {
	if (card.tagType === "urgent") {
		return (
			<span className="badge-tag-coral inline-flex items-center gap-1 text-[11px]">
				<Flame className="size-3" />
				{card.tag}
			</span>
		);
	}
	if (card.tagType === "collab") {
		return (
			<span className="badge-tag-purple inline-flex items-center gap-1 text-[11px]">
				<Users className="size-3" />
				{card.tag}
			</span>
		);
	}
	if (card.tagType === "verified") {
		return (
			<span className="badge-success inline-flex items-center gap-1 text-[11px]">
				<CheckCircle2 className="size-3" />
				{card.tag}
			</span>
		);
	}
	return (
		<span className="badge-tag-yellow inline-flex items-center gap-1 text-[11px]">
			<Zap className="size-3" />
			{card.tag}
		</span>
	);
}

interface DemoCardItemProps {
	card: DemoCard;
	isActiveDrag: boolean;
	onDragStart: (e: DragEvent<HTMLDivElement>, cardId: string) => void;
	onDragEnd: () => void;
	onMoveCard: (
		cardId: string,
		targetColumn: "backlog" | "in_progress" | "done",
	) => void;
}

const DemoCardItem = memo(function DemoCardItem({
	card,
	isActiveDrag,
	onDragStart,
	onDragEnd,
	onMoveCard,
}: DemoCardItemProps) {
	const handleStart = useCallback(
		(e: DragEvent<HTMLDivElement>) => {
			onDragStart(e, card.id);
		},
		[card.id, onDragStart],
	);

	return (
		<div
			aria-grabbed={isActiveDrag}
			className={`card-base cursor-grab rounded-xl border border-hairline-soft bg-canvas p-4 shadow-elevation-1 transition-all hover:border-hairline-strong hover:shadow-elevation-2 active:cursor-grabbing ${
				isActiveDrag ? "opacity-50 ring-2 ring-brand-blue" : ""
			}`}
			draggable
			onDragEnd={onDragEnd}
			onDragStart={handleStart}
			role="listitem"
		>
			<div className="mb-2 flex items-center justify-between">
				<CardTagBadge card={card} />
				<span className="rounded bg-surface px-1.5 py-0.5 font-semibold font-mono text-[11px] text-charcoal">
					{card.sp} SP
				</span>
			</div>

			<h4 className="font-medium text-ink text-sm leading-snug">
				{card.title}
			</h4>
			<p className="mt-1 text-slate text-xs leading-relaxed">
				{card.description}
			</p>

			{/* Quick Move Buttons */}
			<div className="mt-3 flex items-center justify-between border-hairline-soft border-t pt-2 text-[11px]">
				<span className="text-slate">Shift column:</span>
				<div className="flex gap-1">
					{COLUMNS.filter((col) => col.id !== card.columnId).map((targetCol) => (
						<button
							className="cursor-pointer rounded-md bg-surface px-2 py-0.5 font-medium text-charcoal transition-colors hover:bg-surface-pricing-featured hover:text-brand-blue"
							key={targetCol.id}
							onClick={() => onMoveCard(card.id, targetCol.id)}
							type="button"
						>
							→ {targetCol.label.split(" ")[0]}
						</button>
					))}
				</div>
			</div>
		</div>
	);
});

interface DemoColumnProps {
	column: (typeof COLUMNS)[number];
	cards: DemoCard[];
	activeDragId: string | null;
	onDragOver: (e: DragEvent<HTMLDivElement>) => void;
	onDropCard: (
		columnId: "backlog" | "in_progress" | "done",
		cardId: string,
	) => void;
	onDragStart: (e: DragEvent<HTMLDivElement>, cardId: string) => void;
	onDragEnd: () => void;
	onMoveCard: (
		cardId: string,
		targetColumn: "backlog" | "in_progress" | "done",
	) => void;
}

const DemoColumn = memo(function DemoColumn({
	column,
	cards,
	activeDragId,
	onDragOver,
	onDropCard,
	onDragStart,
	onDragEnd,
	onMoveCard,
}: DemoColumnProps) {
	const colCards = cards.filter((c) => c.columnId === column.id);
	const totalSP = colCards.reduce((acc, c) => acc + c.sp, 0);
	const isOverWip = colCards.length > column.wipLimit;

	const handleDrop = useCallback(
		(e: DragEvent<HTMLDivElement>) => {
			e.preventDefault();
			const cardId = e.dataTransfer.getData("text/plain");
			if (cardId) {
				onDropCard(column.id, cardId);
			}
		},
		[column.id, onDropCard],
	);

	return (
		<section
			aria-label={`${column.label} column, ${colCards.length} of ${column.wipLimit} cards`}
			className={`flex flex-col gap-3 rounded-xl p-4 transition-colors ${
				isOverWip
					? "border border-brand-red-dark bg-brand-red/40"
					: "bg-surface-soft"
			}`}
			onDragOver={onDragOver}
			onDrop={handleDrop}
		>
			{/* Column Header */}
			<div className="flex items-center justify-between border-hairline-soft border-b pb-2">
				<div className="flex items-center gap-2">
					<span className="font-semibold text-charcoal text-xs tracking-wide">
						{column.label}
					</span>
					<span className="rounded-full bg-surface px-2 py-0.5 font-bold font-mono text-[11px] text-charcoal">
						{colCards.length}
					</span>
				</div>

				{/* High-Contrast WIP limit label (WCAG AA Compliant) */}
				<div className="flex items-center gap-1.5">
					<span
						className={`font-semibold font-mono text-xs ${
							isOverWip ? "text-brand-red-dark" : "text-charcoal"
						}`}
					>
						WIP {colCards.length}/{column.wipLimit}
					</span>
					{isOverWip ? (
						<span
							className="flex h-2 w-2 rounded-full bg-brand-red-dark"
							title="WIP Limit Exceeded"
						/>
					) : null}
				</div>
			</div>

			{/* Cards List */}
			<div
				className="flex min-h-[220px] flex-col gap-3"
				role="list"
			>
				{colCards.length === 0 ? (
					<div className="flex h-32 flex-col items-center justify-center rounded-lg border border-hairline border-dashed text-slate text-xs">
						<span>Drop cards here</span>
					</div>
				) : (
					colCards.map((card) => (
						<DemoCardItem
							card={card}
							isActiveDrag={activeDragId === card.id}
							key={card.id}
							onDragEnd={onDragEnd}
							onDragStart={onDragStart}
							onMoveCard={onMoveCard}
						/>
					))
				)}
			</div>

			{/* Column Footer Metric */}
			<div className="flex items-center justify-between pt-1 text-[11px] text-slate">
				<span>Total Velocity</span>
				<span className="font-mono">{totalSP} Story Points</span>
			</div>
		</section>
	);
});

function HomeComponent() {
	const { data: session } = authClient.useSession();
	const isAuthenticated = Boolean(session);
	const [cards, setCards] = useState<DemoCard[]>(INITIAL_CARDS);
	const [activeDragId, setActiveDragId] = useState<string | null>(null);
	const [movedCardNotice, setMovedCardNotice] = useState<string | null>(null);

	const moveCard = useCallback(
		(cardId: string, targetColumn: "backlog" | "in_progress" | "done") => {
			setCards((prev) =>
				prev.map((c) => {
					if (c.id === cardId) {
						return { ...c, columnId: targetColumn };
					}
					return c;
				}),
			);
			const movedCard = cards.find((c) => c.id === cardId);
			if (movedCard) {
				const colName = getColumnName(targetColumn);
				setMovedCardNotice(`Moved "${movedCard.title}" to ${colName}`);
				setTimeout(() => {
					setMovedCardNotice(null);
				}, 2500);
			}
		},
		[cards],
	);

	const resetBoard = useCallback(() => {
		setCards(INITIAL_CARDS);
		setMovedCardNotice("Board reset to initial state");
		setTimeout(() => {
			setMovedCardNotice(null);
		}, 2000);
	}, []);

	const handleDragStart = useCallback(
		(e: DragEvent<HTMLDivElement>, cardId: string) => {
			e.dataTransfer.setData("text/plain", cardId);
			setActiveDragId(cardId);
		},
		[],
	);

	const handleDragEnd = useCallback(() => {
		setActiveDragId(null);
	}, []);

	const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
	}, []);

	const handleDropCard = useCallback(
		(columnId: "backlog" | "in_progress" | "done", cardId: string) => {
			moveCard(cardId, columnId);
			setActiveDragId(null);
		},
		[moveCard],
	);

	return (
		<div className="flex flex-col bg-canvas text-ink">
			{/* Top Promo Banner */}
			<div className="promo-banner flex items-center justify-center gap-3">
				<span className="font-medium text-sm">
					VeloBoard 2.0 is live: Instant Lexorank ordering and multi-tenant
					presence.
				</span>
				<Link
					className="badge-promo cursor-pointer text-xs uppercase transition-transform hover:scale-105"
					to="/dashboard"
				>
					Try Live Demo
				</Link>
			</div>

			{/* Hero Section */}
			<section className="mx-auto flex max-w-5xl flex-col items-center px-6 pt-16 pb-14 text-center md:pt-24 md:pb-20">
				<div className="badge-tag-yellow mb-6 inline-flex items-center gap-2">
					<Zap className="size-3.5" />
					<span>Sub-16ms Real-Time Visual Agility</span>
				</div>

				<h1 className="hero-display mb-6 max-w-4xl tracking-tight text-ink">
					High-velocity Kanban engineered for modern software teams
				</h1>

				<p className="subtitle mb-10 max-w-2xl text-charcoal">
					Instantaneous optimistic drag-and-drop, client-side Lexorank
					reordering, real-time WebSocket synchronization, and strict WIP limit
					controls built for peak engineering flow.
				</p>

				<div className="flex flex-wrap items-center justify-center gap-4">
					{!isAuthenticated ? (
						<Link to="/login">
							<Button size="lg" variant="primary">
								Get started free
								<ArrowRight className="ml-2 size-4" />
							</Button>
						</Link>
					) : null}
					<Link to="/dashboard">
						<Button
							size="lg"
							variant={isAuthenticated ? "primary" : "secondary"}
						>
							{isAuthenticated ? "Open workspace" : "Open live workspace"}
						</Button>
					</Link>
				</div>

				{/* Reassurance Feature Highlights */}
				<div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-slate text-xs">
					<span className="inline-flex items-center gap-1.5 rounded-full border border-hairline-soft bg-surface-soft px-3.5 py-1.5 font-medium">
						<Zap className="size-3.5 text-brand-blue" />
						&lt;16ms Optimistic UI
					</span>
					<span className="inline-flex items-center gap-1.5 rounded-full border border-hairline-soft bg-surface-soft px-3.5 py-1.5 font-medium">
						<Radio className="size-3.5 text-success-accent" />
						WebSocket Pub/Sub
					</span>
					<span className="inline-flex items-center gap-1.5 rounded-full border border-hairline-soft bg-surface-soft px-3.5 py-1.5 font-medium">
						<Layers className="size-3.5 text-brand-coral" />
						Strict WIP Capacity Rules
					</span>
					<span className="inline-flex items-center gap-1.5 rounded-full border border-hairline-soft bg-surface-soft px-3.5 py-1.5 font-medium">
						<Shield className="size-3.5 text-brand-teal" />
						Multi-Tenant RBAC
					</span>
				</div>
			</section>

			{/* Interactive Whiteboard Kanban Sandbox Preview */}
			<section className="mx-auto w-full max-w-6xl px-6 pb-20">
				<div className="whiteboard-mockup relative overflow-hidden rounded-2xl border border-hairline-soft bg-canvas p-5 shadow-elevation-3 sm:p-7">
					{/* Sandbox Header */}
					<div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-hairline-soft border-b pb-4">
						<div className="flex items-center gap-3">
							<div className="flex items-center gap-1.5">
								<span className="h-3 w-3 rounded-full bg-rose-400" />
								<span className="h-3 w-3 rounded-full bg-amber-400" />
								<span className="h-3 w-3 rounded-full bg-emerald-400" />
							</div>
							<span className="ml-2 font-semibold text-ink text-sm sm:text-base">
								Sprint 24 · Interactive Sandbox
							</span>
							<span className="hidden items-center gap-1 rounded-full border border-hairline-soft bg-surface-soft px-2 py-0.5 font-medium text-[11px] text-slate md:inline-flex">
								Try moving cards below
							</span>
						</div>

						<div className="flex items-center gap-2.5">
							{/* Live Team Presence Indicator */}
							<div className="flex items-center -space-x-1.5">
								<span
									className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-blue font-bold text-[10px] text-white ring-2 ring-canvas"
									title="Alex (Lead Engineer)"
								>
									AL
								</span>
								<span
									className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-coral font-bold text-[10px] text-white ring-2 ring-canvas"
									title="Sarah (Product Designer)"
								>
									SP
								</span>
								<span
									className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-teal font-bold text-[10px] text-white ring-2 ring-canvas"
									title="Devin (Architect)"
								>
									DK
								</span>
							</div>

							<span className="badge-tag-purple text-[11px]">
								Live WebSocket Sync
							</span>

							<button
								className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-hairline bg-surface-soft px-2.5 py-1 font-medium text-slate text-xs transition-colors hover:bg-surface hover:text-ink"
								onClick={resetBoard}
								title="Reset cards to original layout"
								type="button"
							>
								<RotateCcw className="size-3" />
								<span className="hidden sm:inline">Reset</span>
							</button>
						</div>
					</div>

					{/* Live toast notice inside preview */}
					{movedCardNotice ? (
						<div className="fade-in-0 mb-4 flex items-center justify-between rounded-lg bg-surface-pricing-featured px-3.5 py-2 text-brand-blue text-xs duration-150 animate-in">
							<span className="flex items-center gap-1.5 font-medium">
								<Sparkles className="size-3.5" />
								{movedCardNotice}
							</span>
							<span className="font-mono text-[10px] opacity-75">
								Optimistic Update (&lt;16ms)
							</span>
						</div>
					) : null}

					{/* 3-Column Interactive Kanban Board */}
					<div className="grid grid-cols-1 gap-5 md:grid-cols-3">
						{COLUMNS.map((column) => (
							<DemoColumn
								activeDragId={activeDragId}
								cards={cards}
								column={column}
								key={column.id}
								onDragEnd={handleDragEnd}
								onDragOver={handleDragOver}
								onDragStart={handleDragStart}
								onDropCard={handleDropCard}
								onMoveCard={moveCard}
							/>
						))}
					</div>
				</div>
			</section>

			{/* Pastel Feature Cards Grid (DESIGN.md System) */}
			<section className="mx-auto max-w-6xl px-6 py-16">
				<div className="mb-12 text-center">
					<h2 className="heading-2 mb-3 text-ink">
						Engineered for high-velocity software engineering
					</h2>
					<p className="body-md text-slate">
						Everything high-performing agile engineering teams need to execute
						sprints without friction.
					</p>
				</div>

				<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
					<div className="card-feature-yellow flex flex-col justify-between">
						<div>
							<span className="badge-promo mb-4 inline-block bg-ink-deep text-white">
								Velocity
							</span>
							<h3 className="heading-4 mb-2 text-ink-deep">
								Instant Drag & Drop
							</h3>
							<p className="body-sm text-ink-deep/80">
								Optimistic UI updates within &lt;16ms using client-side Lexorank
								algorithms and zero database lock waits.
							</p>
						</div>
					</div>

					<div className="card-feature-coral flex flex-col justify-between">
						<div>
							<span className="badge-tag-coral mb-4 inline-block">
								Collaboration
							</span>
							<h3 className="heading-4 mb-2 text-ink-deep">Live Presence</h3>
							<p className="body-sm text-ink-deep/80">
								Real-time WebSocket subscriptions stream live movements, ticket
								assignments, and collaborator avatars.
							</p>
						</div>
					</div>

					<div className="card-feature-teal flex flex-col justify-between">
						<div>
							<span className="badge-tag-yellow mb-4 inline-block">
								Governance
							</span>
							<h3 className="heading-4 mb-2 text-ink-deep">WIP Flow Limits</h3>
							<p className="body-sm text-ink-deep/80">
								Strict column capacity thresholds and bottleneck stress monitors
								prevent sprint overload and developer burnout.
							</p>
						</div>
					</div>

					<div className="card-feature-rose flex flex-col justify-between">
						<div>
							<span className="badge-tag-purple mb-4 inline-block">
								Ergonomics
							</span>
							<h3 className="heading-4 mb-2 text-ink-deep">
								Power Command Palette
							</h3>
							<p className="body-sm text-ink-deep/80">
								Global ⌘K quick jump, keyboard card navigation, and instant
								triage built for power users.
							</p>
						</div>
					</div>
				</div>
			</section>

			{/* High-Impact Dark CTA Banner */}
			<section className="mx-auto max-w-6xl px-6 py-12">
				<div className="flex flex-col items-center justify-between gap-8 rounded-3xl bg-ink-deep p-8 text-center sm:p-12 md:flex-row md:text-left">
					<div className="max-w-xl">
						<h3 className="font-medium text-2xl text-white sm:text-3xl">
							Ready to accelerate your team's sprint cycle?
						</h3>
						<p className="mt-2 text-on-dark-muted text-sm sm:text-base">
							Join thousands of agile developers shipping software faster with
							zero-friction visual kanban.
						</p>
					</div>
					<div className="flex flex-wrap items-center gap-3">
						{!isAuthenticated ? (
							<Link to="/login">
								<Button size="lg" variant="yellow">
									Get started free
								</Button>
							</Link>
						) : null}
						<Link to="/dashboard">
							<Button
								size="lg"
								variant={isAuthenticated ? "yellow" : "outlineOnDark"}
							>
								{isAuthenticated ? "Open workspace" : "Live Workspace"}
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* Dark Footer (DESIGN.md) */}
			<footer className="footer-region mt-12 border-hairline-soft border-t bg-footer-bg">
				<div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-16 md:grid-cols-4 lg:grid-cols-6">
					<div className="col-span-2">
						<div className="mb-4 flex items-center gap-2">
							<span className="flex h-7 items-center justify-center rounded-md bg-brand-yellow px-2 font-bold text-ink-deep text-xs">
								VB
							</span>
							<span className="font-semibold text-base text-white">
								VeloBoard
							</span>
						</div>
						<p className="body-sm text-steel">
							The high-velocity agile workspace for modern software engineering
							teams.
						</p>
					</div>
					<div className="flex flex-col gap-2">
						<span className="body-md-medium text-white">Product</span>
						<Link className="footer-link" to="/dashboard">
							Kanban Workspace
						</Link>
						<Link className="footer-link" to="/dashboard">
							Real-Time Sync
						</Link>
						<Link className="footer-link" to="/dashboard">
							WIP Limits
						</Link>
					</div>
					<div className="flex flex-col gap-2">
						<span className="body-md-medium text-white">Solutions</span>
						<Link className="footer-link" to="/dashboard">
							Agile Sprints
						</Link>
						<Link className="footer-link" to="/dashboard">
							Continuous Delivery
						</Link>
						<Link className="footer-link" to="/dashboard">
							Engineering Teams
						</Link>
					</div>
					<div className="flex flex-col gap-2">
						<span className="body-md-medium text-white">Platform</span>
						<Link className="footer-link" to="/dashboard">
							Command Palette (⌘K)
						</Link>
						<Link className="footer-link" to="/dashboard">
							Lexorank Engine
						</Link>
						<Link className="footer-link" to="/dashboard">
							WebSocket Pub/Sub
						</Link>
					</div>
					<div className="flex flex-col gap-2">
						<span className="body-md-medium text-white">Account</span>
						<Link className="footer-link" to="/login">
							Sign In
						</Link>
						<Link className="footer-link" to="/login">
							Create Account
						</Link>
						<Link className="footer-link" to="/dashboard">
							Workspace
						</Link>
					</div>
				</div>
				<div className="mx-auto flex max-w-6xl items-center justify-between border-white/10 border-t px-6 pt-6 pb-12 text-steel text-xs">
					<span>&copy; 2026 VeloBoard Inc. All rights reserved.</span>
					<span className="text-slate text-xs">
						Engineered for speed, stability, and visual flow.
					</span>
				</div>
			</footer>
		</div>
	);
}
