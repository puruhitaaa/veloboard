import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@veloboard/ui/components/button";
import { Input } from "@veloboard/ui/components/input";
import { Label } from "@veloboard/ui/components/label";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { type FormEvent, useCallback, useState } from "react";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";

import Loader from "./loader";

export default function SignUpForm({
	onSwitchToSignIn,
}: {
	onSwitchToSignIn: () => void;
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
			name: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			await authClient.signUp.email(
				{
					email: value.email,
					name: value.name,
					password: value.password,
				},
				{
					onError: (error) => {
						toast.error(
							error.error.message ||
								error.error.statusText ||
								"Failed to create account"
						);
					},
					onSuccess: () => {
						navigate({
							to: "/dashboard",
						});
						toast.success(
							"Account created successfully! Welcome to VeloBoard."
						);
					},
				}
			);
		},
		validators: {
			onSubmit: z.object({
				email: z.string().email("Please enter a valid email address"),
				name: z.string().min(2, "Name must be at least 2 characters"),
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
					Create an account
				</h1>
				<p className="mt-1.5 text-slate text-sm">
					Start collaborating with high-velocity agile kanban boards
				</p>
			</div>

			<form className="space-y-4" onSubmit={handleSubmit}>
				<div>
					<form.Field name="name">
						{(field) => (
							<div className="space-y-1.5">
								<Label
									className="font-medium text-charcoal text-xs"
									htmlFor={field.name}
								>
									Full Name
								</Label>
								<div className="relative flex items-center">
									<User className="pointer-events-none absolute left-3.5 size-4 text-slate/70" />
									<Input
										autoComplete="name"
										className="pl-10"
										id={field.name}
										name={field.name}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Alex Rivera"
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
					<form.Field name="email">
						{(field) => (
							<div className="space-y-1.5">
								<Label
									className="font-medium text-charcoal text-xs"
									htmlFor={field.name}
								>
									Work Email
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
										placeholder="alex@company.com"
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
								<Label
									className="font-medium text-charcoal text-xs"
									htmlFor={field.name}
								>
									Password
								</Label>
								<div className="relative flex items-center">
									<Lock className="pointer-events-none absolute left-3.5 size-4 text-slate/70" />
									<Input
										autoComplete="new-password"
										className="pr-10 pl-10"
										id={field.name}
										name={field.name}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Min. 8 characters"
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
								<p className="text-[11px] text-stone">
									Must contain at least 8 characters.
								</p>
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
										Creating account...
									</>
								) : (
									"Create free account"
								)}
							</Button>
						)}
					</form.Subscribe>
				</div>
			</form>

			<div className="mt-6 text-center text-slate text-xs">
				<span>Already have a VeloBoard account? </span>
				<button
					className="ml-1 inline-flex cursor-pointer items-center gap-0.5 font-medium text-brand-blue hover:underline"
					onClick={onSwitchToSignIn}
					type="button"
				>
					Sign in
				</button>
			</div>
		</div>
	);
}
