import { createFileRoute, Outlet, redirect, useMatches } from "@tanstack/react-router";
import { AppShell, MainPane, MainPaneTitle } from "#/components/ui/appshell";
import { useAuthStore } from "#/stores/auth-store";

export const Route = createFileRoute("/app")({
	staticData: {
		title: "App",
	},
	beforeLoad: () => {
		const { isAuthenticated } = useAuthStore.getState();
		if (!isAuthenticated) {
			throw redirect({ to: "/login" });
		}
	},
	component: RouteComponent,
});

function RouteComponent() {
	const title = useMatches({
		select: (matches) => {
			const activeMatch = [...matches]
				.reverse()
				.find((match) => typeof match.staticData?.title === "string");
			return activeMatch?.staticData?.title ?? "App";
		},
	});

	return (
		<AppShell>
			<MainPane>
				<MainPaneTitle>{title}</MainPaneTitle>
				<Outlet />
			</MainPane>
		</AppShell>
	);
}
