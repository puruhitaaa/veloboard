import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@veloboard/ui/components/button";
import { Input } from "@veloboard/ui/components/input";
import { Label } from "@veloboard/ui/components/label";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { type FormEvent, useCallback, useState } from "react";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";

import Loader from "./loader";

export default function SignInForm({
	onSwitchToSignUp,
}: {
	onSwitchToSignUp: () => void;
}) {
	const navigate = useNavigate({
		from: "/",
	});
	const { isPending } = authClient.useSession();
	const [showPassword, setShowPassword] = useState(false);

	const toggleShowPassword = useCallback(() => {
		setShowPassword((prev) => !prev);
	}, []);

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			await authClient.signIn.email(
				{
					email: value.email,
					password: value.password,
				},
				{
					onError: (error) => {
						toast.error(
							error.error.message ||
								error.error.statusText ||
								"Failed to sign in"
						);
					},
					onSuccess: () => {
						navigate({
							to: "/dashboard",
						});
						toast.success("Welcome back to VeloBoard!");
					},
				}
			);
		},
		validators: {
			onSubmit: z.object({
				email: z.string().email("Please enter a valid email address"),
				password: z.string().min(8, "Password must be at least 8 characters"),
			}),
		},
	});

	const handleSubmit = useCallback(
		(e: FormEvent<HTMLFormElement>) => {
			e.preventDefault();
			e.stopPropagation();
			form.handleSubmit();
		},
		[form]
	);

	if (isPending) {
		return (
			<div className="flex h-64 items-center justify-center">
				<Loader />
			</div>
		);
	}

	return (
		<div className="w-full">
			<div className="mb-6 text-center">
				<h1 className="font-semibold text-2xl text-ink tracking-tight">
					Welcome back
				</h1>
				<p className="mt-1.5 text-slate text-sm">
					Enter your credentials to access your agile workspaces
				</p>
			</div>

			<form className="space-y-4" onSubmit={handleSubmit}>
				<div>
					<form.Field name="email">
						{(field) => (
							<div className="space-y-1.5">
								<Label
									className="font-medium text-charcoal text-xs"
									htmlFor={field.name}
								>
									Email address
								</Label>
								<div className="relative flex items-center">
									<Mail className="pointer-events-none absolute left-3.5 size-4 text-slate/70" />
									<Input
										autoCapitalize="none"
										autoComplete="email"
										autoCorrect="off"
										className="pl-10"
										id={field.name}
										name={field.name}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="you@company.com"
										type="email"
										value={field.state.value}
									/>
								</div>
								{field.state.meta.errors.map((error) => (
									<p
										className="font-medium text-brand-red-dark text-xs"
										key={error?.message}
									>
										{error?.message}
									</p>
								))}
							</div>
						)}
					</form.Field>
				</div>

				<div>
					<form.Field name="password">
						{(field) => (
							<div className="space-y-1.5">
								<div className="flex items-center justify-between">
									<Label
										className="font-medium text-charcoal text-xs"
										htmlFor={field.name}
									>
										Password
									</Label>
								</div>
								<div className="relative flex items-center">
									<Lock className="pointer-events-none absolute left-3.5 size-4 text-slate/70" />
									<Input
										autoComplete="current-password"
										className="pr-10 pl-10"
										id={field.name}
										name={field.name}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="••••••••"
										type={showPassword ? "text" : "password"}
										value={field.state.value}
									/>
									<button
										aria-label={
											showPassword ? "Hide password" : "Show password"
										}
										className="absolute right-3 cursor-pointer text-slate/70 transition-colors hover:text-ink focus:outline-none"
										onClick={toggleShowPassword}
										tabIndex={-1}
										type="button"
									>
										{showPassword ? (
											<EyeOff className="size-4" />
										) : (
											<Eye className="size-4" />
										)}
									</button>
								</div>
								{field.state.meta.errors.map((error) => (
									<p
										className="font-medium text-brand-red-dark text-xs"
										key={error?.message}
									>
										{error?.message}
									</p>
								))}
							</div>
						)}
					</form.Field>
				</div>

				<div className="pt-2">
					<form.Subscribe
						selector={(state) => ({
							canSubmit: state.canSubmit,
							isSubmitting: state.isSubmitting,
						})}
					>
						{({ canSubmit, isSubmitting }) => (
							<Button
								className="h-11 w-full rounded-full font-medium text-sm shadow-elevation-1 transition-transform active:scale-[0.99]"
								disabled={!canSubmit || isSubmitting}
								type="submit"
								variant="primary"
							>
								{isSubmitting ? (
									<>
										<Loader2 className="mr-2 size-4 animate-spin" />
										Signing in...
									</>
								) : (
									"Sign in to VeloBoard"
								)}
							</Button>
						)}
					</form.Subscribe>
				</div>
			</form>

			<div className="mt-6 text-center text-slate text-xs">
				<span>Don't have an account yet? </span>
				<button
					className="ml-1 inline-flex cursor-pointer items-center gap-0.5 font-medium text-brand-blue hover:underline"
					onClick={onSwitchToSignUp}
					type="button"
				>
					Sign up for free
				</button>
			</div>
		</div>
	);
}
