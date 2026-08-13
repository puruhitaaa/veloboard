import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@veloboard/ui/components/card";
import { Button } from "@veloboard/ui/components/button";

import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/_auth/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  const { session } = Route.useRouteContext();

  const privateData = useQuery(orpc.privateData.queryOptions());

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="badge-tag-yellow mb-2">Workspace Dashboard</div>
          <h1 className="heading-2 text-ink">Welcome back, {session.data?.user.name}</h1>
          <p className="body-sm text-slate">Manage your active sprint boards and collaboration spaces.</p>
        </div>
        <Button variant="primary" size="lg">
          + Create New Board
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="card-base shadow-elevation-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="badge-tag-purple">Active Sprint</span>
              <span className="badge-success">Sync Active</span>
            </div>
            <CardTitle className="mt-2 text-lg font-medium text-ink">Sprint 24 Board</CardTitle>
            <CardDescription className="text-slate">Core Kanban backlog and active task pipeline.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mt-4 flex items-center justify-between text-xs text-charcoal">
              <span>17 Tasks Total</span>
              <span className="font-semibold text-brand-blue">Open Board &rarr;</span>
            </div>
          </CardContent>
        </Card>

        <Card className="card-base shadow-elevation-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="badge-tag-yellow">Planning</span>
              <span className="text-xs text-slate">Draft</span>
            </div>
            <CardTitle className="mt-2 text-lg font-medium text-ink">Roadmap Q3</CardTitle>
            <CardDescription className="text-slate">Long-range epic planning and milestone tracker.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mt-4 flex items-center justify-between text-xs text-charcoal">
              <span>6 Epics</span>
              <span className="font-semibold text-brand-blue">Open Board &rarr;</span>
            </div>
          </CardContent>
        </Card>

        <Card className="card-base shadow-elevation-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="badge-tag-coral">Security & API</span>
              <span className="text-xs text-emerald-600">Secure</span>
            </div>
            <CardTitle className="mt-2 text-lg font-medium text-ink">Authenticated API</CardTitle>
            <CardDescription className="text-slate">
              {privateData.isLoading
                ? "Verifying private session..."
                : privateData.data?.message || "Session validated"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mt-4 text-xs text-slate">
              Logged in as <span className="font-medium text-ink">{session.data?.user.email}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
