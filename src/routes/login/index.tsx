import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { type } from "arktype";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/stores/auth-store";

const emailSchema = type("string.email");
const passwordSchema = type("string >= 1");
const loginSchema = type({
	email: emailSchema,
	password: passwordSchema,
});

export const Route = createFileRoute("/login/")({
	staticData: {
		title: "Login",
	},
	beforeLoad: () => {
		const { isAuthenticated } = useAuthStore.getState();
		if (isAuthenticated) {
			throw redirect({ to: "/app/users" });
		}
	},
	component: AuthLeftSigninShowcasePage,
});

function AuthLeftSigninShowcasePage() {
	return (
		<div className="min-h-svh grid grid-cols-1 bg-background text-foreground lg:grid-cols-[minmax(440px,1fr)_1.2fr]">
			<LeftColumn />
			<RightColumn />
		</div>
	);
}

function LeftColumn() {
	return (
		<div className="flex items-center justify-center px-6 py-12 lg:px-12">
			<div className="w-full max-w-sm">
				<BrandRow />
				<div className="mt-12">
					<h1 className="font-heading text-3xl tracking-tight">Iniciar sesión</h1>
					<p className="mt-2 text-muted-foreground text-sm">
						Bienvenid@ de nuevo
					</p>
				</div>
				<SignInForm />
			</div>
		</div>
	);
}

function BrandRow() {
	return (
		<div className="flex items-center gap-2">
			<BrandMark />
			<span className="font-mono text-[11px] text-muted-foreground uppercase tracking-[0.3em]">
				CheckIO
			</span>
		</div>
	);
}

function BrandMark() {
	return (
		<svg
			viewBox="0 0 24 24"
			aria-hidden
			className="size-5 text-foreground"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
		>
			<rect x="3" y="3" width="18" height="18" rx="4" />
			<path d="M3 12 L21 12" />
			<path d="M12 3 L12 21" />
		</svg>
	);
}

function SignInForm() {
	const [reveal, setReveal] = useState(false);
	const navigate = useNavigate();
	const login = useAuthStore((state) => state.login);
	const clearError = useAuthStore((state) => state.clearError);
	const authError = useAuthStore((state) => state.error);

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		validators: {
			onSubmit: ({ value }) =>
				loginSchema.allows(value) ? undefined : "Invalid login payload",
		},
		onSubmit: async ({ value }) => {
			await login(value);
			if (useAuthStore.getState().isAuthenticated) {
				await navigate({ to: "/app/users" });
			}
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				void form.handleSubmit();
			}}
			className="flex flex-col gap-4"
		>
			<form.Field
				name="email"
				validators={{
					onSubmit: ({ value }) =>
						emailSchema.allows(value.trim()) ? undefined : "Email is invalid",
				}}
			>
				{(field) => (
					<Field>
						<FieldLabel htmlFor={field.name}>Email</FieldLabel>
						<Input
							id={field.name}
							type="email"
							required
							placeholder="you@example.com"
							autoComplete="email"
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => {
								if (authError) clearError();
								field.handleChange(e.target.value);
							}}
							nativeInput
						/>
						{field.state.meta.errors.length ? (
							<p className="text-destructive text-sm">
								{String(field.state.meta.errors[0])}
							</p>
						) : null}
					</Field>
				)}
			</form.Field>

			<form.Field
				name="password"
				validators={{
					onSubmit: ({ value }) =>
						passwordSchema.allows(value.trim())
							? undefined
							: "Password is required",
				}}
			>
				{(field) => (
					<Field>
						<FieldLabel htmlFor={field.name}>Password</FieldLabel>
						<InputGroup>
							<InputGroupInput
								id={field.name}
								type={reveal ? "text" : "password"}
								required
								placeholder="••••••••"
								autoComplete="current-password"
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => {
									if (authError) clearError();
									field.handleChange(e.target.value);
								}}
								nativeInput
							/>
							<InputGroupAddon align="inline-end">
								<button
									type="button"
									onClick={() => setReveal((v) => !v)}
									aria-label={reveal ? "Hide password" : "Show password"}
									className="cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									{reveal ? (
										<EyeOffIcon className="size-4" />
									) : (
										<EyeIcon className="size-4" />
									)}
								</button>
							</InputGroupAddon>
						</InputGroup>
						{field.state.meta.errors.length ? (
							<p className="text-destructive text-sm">
								{String(field.state.meta.errors[0])}
							</p>
						) : null}
					</Field>
				)}
			</form.Field>

			{authError ? <p className="text-destructive text-sm">{authError}</p> : null}

			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(isSubmitting) => (
					<Button type="submit" size="lg" loading={isSubmitting} className="mt-2">
						Login
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}

function RightColumn() {
	return (
		<div
			className="relative hidden items-center justify-center overflow-hidden border-border border-l lg:flex"
			style={{
				background: [
					"radial-gradient(60% 50% at 15% 15%, color-mix(in oklab, var(--primary) 12%, transparent), transparent 65%)",
					"radial-gradient(55% 55% at 85% 85%, color-mix(in oklab, var(--foreground) 8%, transparent), transparent 70%)",
				].join(", "),
			}}
		>
			<div className="relative flex w-full max-w-xl flex-col items-center gap-12 px-12">
				<TestimonialCard />
				<LogoStrip />
			</div>
		</div>
	);
}

function TestimonialCard() {
	return (
		<Card className="w-full p-8">
			<div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.3em]">
				Testimonial
			</div>
			<blockquote className="mt-5 font-heading text-2xl leading-snug tracking-tight">
				“Orbit feels like the platform we always wanted to build ourselves —
				fast, opinionated, and out of the way.”
			</blockquote>
			<div className="mt-8 flex items-center gap-3">
				<Avatar>
					<AvatarFallback>PJ</AvatarFallback>
				</Avatar>
				<div className="flex flex-col">
					<span className="font-medium text-sm">Priya Joshi</span>
					<span className="text-muted-foreground text-xs">
						Head of Design, Foundry Labs
					</span>
				</div>
			</div>
		</Card>
	);
}

function LogoStrip() {
	const logos = ["ATLAS", "FOUNDRY", "NIMBUS", "QUARTZ"];
	return (
		<div className="flex w-full flex-col items-center gap-4">
			<div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.3em]">
				Trusted by 2,400 teams
			</div>
			<div className="flex w-full items-center justify-center gap-6 text-muted-foreground">
				{logos.map((logo, i) => (
					<div key={logo} className="flex items-center gap-6">
						{i > 0 ? (
							<Separator orientation="vertical" className="h-4" />
						) : null}
						<span className="font-heading font-bold text-sm uppercase tracking-[0.25em]">
							{logo}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}
