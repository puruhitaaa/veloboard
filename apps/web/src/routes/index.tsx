import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "@veloboard/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@veloboard/ui/components/card";
import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

function HomeComponent() {
  const healthCheck = useQuery(orpc.healthCheck.queryOptions());

  return (
    <div className="flex flex-col bg-canvas text-ink">
      {/* Top Promo Banner */}
      <div className="promo-banner flex items-center justify-center gap-3">
        <span>The next generation of real-time agile visual workspace is here.</span>
        <span className="badge-promo cursor-pointer text-xs uppercase">NEW RELEASE</span>
      </div>

      {/* Hero Section */}
      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 py-20 text-center md:py-28">
        <div className="badge-tag-yellow mb-6">
          High-Velocity Kanban
        </div>

        <h1 className="hero-display mb-6 max-w-4xl tracking-tight text-ink">
          See how teams get great done with VeloBoard
        </h1>

        <p className="subtitle mb-10 max-w-2xl text-charcoal">
          Instantaneous, optimistic drag-and-drop Kanban with real-time WebSocket synchronization,
          WIP limit controls, and deep agile workflows built for high-performance teams.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/login">
            <Button variant="primary" size="lg">
              Get started free
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary" size="lg">
              Open workspace
            </Button>
          </Link>
        </div>

        {/* API Status Chip */}
        <div className="mt-8 flex items-center gap-2 rounded-full border border-hairline-soft bg-surface px-4 py-1.5 text-xs">
          <span
            className={`h-2 w-2 rounded-full ${
              healthCheck.data ? "bg-emerald-500" : "bg-rose-500"
            }`}
          />
          <span className="text-slate font-medium">
            System Status:{" "}
            {healthCheck.isLoading
              ? "Connecting..."
              : healthCheck.data
                ? "API Active & Synchronized"
                : "Offline"}
          </span>
        </div>
      </section>

      {/* Whiteboard Mockup Preview */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="whiteboard-mockup relative overflow-hidden rounded-xl border border-hairline-soft bg-canvas p-6 shadow-elevation-3">
          <div className="mb-4 flex items-center justify-between border-b border-hairline-soft pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 rounded-full bg-rose-400" />
              <span className="flex h-3 w-3 rounded-full bg-amber-400" />
              <span className="flex h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-2 text-sm font-semibold text-ink">Sprint 24 Board</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-tag-purple">Real-Time Pub/Sub</span>
              <span className="badge-success">WIP Compliant</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Column 1 */}
            <div className="flex flex-col gap-3 rounded-lg bg-surface p-3.5">
              <div className="flex items-center justify-between font-medium text-xs text-charcoal">
                <span>BACKLOG (3)</span>
                <span className="text-steel font-mono">WIP 0/5</span>
              </div>
              <div className="card-base bg-canvas p-3.5 shadow-elevation-1">
                <div className="mb-2 flex items-center justify-between">
                  <span className="badge-tag-coral text-[11px]">Urgent</span>
                  <span className="text-xs font-semibold text-slate">5 SP</span>
                </div>
                <h4 className="text-sm font-medium text-ink">Optimize WebSocket reconnection loop</h4>
                <p className="mt-1 text-xs text-slate">Handle exponential backoff on dropped sessions</p>
              </div>
              <div className="card-base bg-canvas p-3.5 shadow-elevation-1">
                <div className="mb-2 flex items-center justify-between">
                  <span className="badge-tag-yellow text-[11px]">Feature</span>
                  <span className="text-xs font-semibold text-slate">3 SP</span>
                </div>
                <h4 className="text-sm font-medium text-ink">Lexorank fractional indexing</h4>
                <p className="mt-1 text-xs text-slate">Zero database lock reordering engine</p>
              </div>
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-3 rounded-lg bg-surface p-3.5">
              <div className="flex items-center justify-between font-medium text-xs text-charcoal">
                <span>IN PROGRESS (2)</span>
                <span className="text-steel font-mono">WIP 2/3</span>
              </div>
              <div className="card-base bg-canvas p-3.5 border-l-4 border-l-brand-blue shadow-elevation-1">
                <div className="mb-2 flex items-center justify-between">
                  <span className="badge-tag-purple text-[11px]">UI & CSS</span>
                  <span className="text-xs font-semibold text-slate">8 SP</span>
                </div>
                <h4 className="text-sm font-medium text-ink">Design Tokens & globals.css sync</h4>
                <p className="mt-1 text-xs text-slate">Pixel-perfect adherence to DESIGN.md</p>
              </div>
            </div>

            {/* Column 3 */}
            <div className="flex flex-col gap-3 rounded-lg bg-surface p-3.5">
              <div className="flex items-center justify-between font-medium text-xs text-charcoal">
                <span>DONE (12)</span>
                <span className="text-emerald-600 font-mono">Completed</span>
              </div>
              <div className="card-base bg-canvas p-3.5 opacity-90 shadow-elevation-1">
                <div className="mb-2 flex items-center justify-between">
                  <span className="badge-success text-[11px]">Verified</span>
                  <span className="text-xs font-semibold text-slate">2 SP</span>
                </div>
                <h4 className="text-sm font-medium text-ink">Better-Auth monorepo integration</h4>
                <p className="mt-1 text-xs text-slate">Session management and RBAC security layer</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pastel Feature Cards Grid (DESIGN.md) */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-12 text-center">
          <h2 className="heading-2 mb-3 text-ink">Engineered for agile visual collaboration</h2>
          <p className="body-md text-slate">Everything you need to orchestrate complex sprint delivery effortlessly.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="card-feature-yellow flex flex-col justify-between">
            <div>
              <span className="badge-promo mb-4 inline-block bg-ink-deep text-white">Velocity</span>
              <h3 className="heading-4 mb-2 text-ink-deep">Instant Drag & Drop</h3>
              <p className="body-sm text-ink-deep/80">Optimistic UI updates within &lt;16ms using client-side Lexorank algorithms.</p>
            </div>
          </div>

          <div className="card-feature-coral flex flex-col justify-between">
            <div>
              <span className="badge-tag-coral mb-4 inline-block bg-brand-coral text-white">Collaboration</span>
              <h3 className="heading-4 mb-2 text-ink-deep">Live Presence</h3>
              <p className="body-sm text-ink-deep/80">Real-time WebSocket subscriptions stream movements, edits, and active presence pills.</p>
            </div>
          </div>

          <div className="card-feature-teal flex flex-col justify-between">
            <div>
              <span className="badge-tag-yellow mb-4 inline-block bg-brand-teal text-white">Governance</span>
              <h3 className="heading-4 mb-2 text-ink-deep">WIP Flow Limits</h3>
              <p className="body-sm text-ink-deep/80">Configurable column capacities and bottleneck stress monitors prevent burnout.</p>
            </div>
          </div>

          <div className="card-feature-rose flex flex-col justify-between">
            <div>
              <span className="badge-tag-purple mb-4 inline-block bg-brand-rose text-white">Productivity</span>
              <h3 className="heading-4 mb-2 text-ink-deep">Power Hotkeys</h3>
              <p className="body-sm text-ink-deep/80">Frictionless keyboard shortcuts for creation, quick assignment, and fast triage.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Footer (DESIGN.md) */}
      <footer className="footer-region mt-20 border-t border-hairline-soft">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-7 items-center justify-center rounded-md bg-brand-yellow px-2 font-bold text-xs text-ink-deep">
                VB
              </span>
              <span className="text-base font-semibold text-white">VeloBoard</span>
            </div>
            <p className="body-sm text-steel">
              The high-velocity agile workspace for modern software engineering teams.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="body-md-medium text-white">Product</span>
            <a href="#" className="footer-link">Kanban Boards</a>
            <a href="#" className="footer-link">Real-Time Sync</a>
            <a href="#" className="footer-link">WIP Limits</a>
          </div>
          <div className="flex flex-col gap-2">
            <span className="body-md-medium text-white">Solutions</span>
            <a href="#" className="footer-link">Agile Teams</a>
            <a href="#" className="footer-link">Sprint Planning</a>
            <a href="#" className="footer-link">Daily Standups</a>
          </div>
          <div className="flex flex-col gap-2">
            <span className="body-md-medium text-white">Resources</span>
            <a href="#" className="footer-link">Documentation</a>
            <a href="#" className="footer-link">API Reference</a>
            <a href="#" className="footer-link">Guides</a>
          </div>
          <div className="flex flex-col gap-2">
            <span className="body-md-medium text-white">Company</span>
            <a href="#" className="footer-link">About</a>
            <a href="#" className="footer-link">Careers</a>
            <a href="#" className="footer-link">Contact</a>
          </div>
        </div>
        <div className="mx-auto mt-12 flex max-w-6xl items-center justify-between border-t border-white/10 pt-6 text-xs text-steel">
          <span>&copy; 2026 VeloBoard Inc. All rights reserved.</span>
          <span className="micro">Crafted following DESIGN.md design system tokens.</span>
        </div>
      </footer>
    </div>
  );
}
