"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import type { Activity, Task } from "@/lib/types";
import { formatDateTime, formatLabel } from "@/lib/utils";

interface OverviewResponse {
  metrics: {
    total_discovered: number;
    researched: number;
    qualified: number;
    demos_generated: number;
    drafts_awaiting_review: number;
    compliance_blocked: number;
    replies_or_interested: number;
    won_clients: number;
  };
  by_country: Record<string, number>;
  by_niche: Record<string, number>;
  recent_activity: Activity[];
  upcoming_tasks: Task[];
}

export default function OverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<OverviewResponse>("/reports/overview")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  const cards = data
    ? [
        { label: "Total Discovered", value: data.metrics.total_discovered, href: "/prospects" },
        { label: "Researched", value: data.metrics.researched, href: "/prospects?lead_status=researched" },
        { label: "Qualified", value: data.metrics.qualified, href: "/prospects?lead_status=qualified" },
        { label: "Demos Generated", value: data.metrics.demos_generated, href: "/demos" },
        { label: "Drafts Awaiting Review", value: data.metrics.drafts_awaiting_review, href: "/outreach" },
        { label: "Compliance Blocked", value: data.metrics.compliance_blocked, href: "/outreach", alert: true },
        { label: "Replies / Interested", value: data.metrics.replies_or_interested, href: "/pipeline" },
        { label: "Won Clients", value: data.metrics.won_clients, href: "/pipeline" },
      ]
    : [];

  return (
    <AppShell>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
          <p className="text-xs text-zinc-500">
            Pipeline snapshot across Germany and the United Kingdom. Drafts never imply delivery.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/discover"
            className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
          >
            Discover Businesses
          </Link>
          <Link
            href="/pipeline"
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Open Pipeline
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {!data && !error && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg border border-zinc-200 bg-white" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {cards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className="rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-300"
              >
                <p className="text-xs font-medium text-zinc-500">{card.label}</p>
                <p
                  className={
                    card.alert && card.value > 0
                      ? "mt-1.5 text-2xl font-semibold text-rose-700"
                      : "mt-1.5 text-2xl font-semibold text-zinc-900"
                  }
                >
                  {card.value}
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-lg border border-zinc-200 bg-white p-4">
              <h2 className="text-sm font-semibold">Leads by Country</h2>
              <div className="mt-3 space-y-2.5">
                {Object.entries(data.by_country).length === 0 && (
                  <p className="text-xs text-zinc-500">No leads discovered yet.</p>
                )}
                {Object.entries(data.by_country).map(([country, count]) => (
                  <div key={country} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-700">
                      {country === "GB" ? "United Kingdom (GB)" : country === "DE" ? "Germany (DE)" : country}
                    </span>
                    <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-900">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white p-4">
              <h2 className="text-sm font-semibold">Leads by Niche</h2>
              <div className="mt-3 space-y-2.5">
                {Object.entries(data.by_niche).length === 0 && (
                  <p className="text-xs text-zinc-500">No leads discovered yet.</p>
                )}
                {Object.entries(data.by_niche).map(([niche, count]) => (
                  <div key={niche} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-700">{formatLabel(niche)}</span>
                    <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-900">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-lg border border-zinc-200 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
                <h2 className="text-sm font-semibold">Recent Activity</h2>
                <Link href="/activity" className="text-xs text-rose-700 hover:underline">
                  View all
                </Link>
              </div>
              <ul className="divide-y divide-zinc-100">
                {data.recent_activity.length === 0 && (
                  <li className="px-4 py-6 text-xs text-zinc-500">No activity recorded yet.</li>
                )}
                {data.recent_activity.map((act) => (
                  <li key={act.id} className="flex items-start justify-between gap-4 px-4 py-2.5 text-xs">
                    <div>
                      <p className="text-zinc-800">{act.description}</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        {formatLabel(act.activity_type)}
                        {act.business ? ` · ${act.business.name}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-zinc-400">
                      {formatDateTime(act.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white">
              <div className="border-b border-zinc-100 px-4 py-3">
                <h2 className="text-sm font-semibold">Upcoming Tasks</h2>
              </div>
              <ul className="divide-y divide-zinc-100">
                {data.upcoming_tasks.length === 0 && (
                  <li className="px-4 py-6 text-xs text-zinc-500">No pending tasks.</li>
                )}
                {data.upcoming_tasks.map((t) => (
                  <li key={t.id} className="px-4 py-2.5 text-xs">
                    <p className="font-medium text-zinc-800">{t.title}</p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      {t.business?.name || "Lead"} · Due {t.due_at ? formatDateTime(t.due_at) : "Unscheduled"}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
