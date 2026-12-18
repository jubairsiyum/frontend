"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import type { Business } from "@/lib/types";
import { formatLabel } from "@/lib/utils";

const VISIBLE_COLUMNS = [
  "discovered",
  "researched",
  "qualified",
  "demo_generated",
  "outreach_draft_ready",
  "compliance_blocked",
  "contacted",
  "replied",
  "interested",
  "proposal_sent",
  "won",
  "do_not_contact",
];

export default function PipelinePage() {
  const [columns, setColumns] = useState<Record<string, Business[]>>({});
  const [country, setCountry] = useState("");
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    const qs = country ? `?country_code=${country}` : "";
    apiFetch<{ columns: Record<string, Business[]> }>(`/pipeline${qs}`)
      .then((res) => setColumns(res.columns))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country]);

  const moveCard = async (businessId: number, targetStatus: string) => {
    try {
      await apiFetch(`/businesses/${businessId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: targetStatus }),
      });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Status update failed.");
    }
  };

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">CRM Pipeline</h1>
          <p className="text-xs text-zinc-500">
            Drag prospects between columns. Every status transition is logged with actor and timestamp.
          </p>
        </div>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs"
        >
          <option value="">All countries</option>
          <option value="GB">United Kingdom</option>
          <option value="DE">Germany</option>
        </select>
      </div>

      {error && <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-800">{error}</div>}

      <div className="flex gap-3 overflow-x-auto pb-4">
        {VISIBLE_COLUMNS.map((status) => {
          const cards = columns[status] || [];
          return (
            <div
              key={status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggingId) {
                  moveCard(draggingId, status);
                  setDraggingId(null);
                }
              }}
              className="w-64 shrink-0 rounded-lg border border-zinc-200 bg-zinc-100/70 p-2.5"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-zinc-700">{formatLabel(status)}</span>
                <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 border border-zinc-200">
                  {cards.length}
                </span>
              </div>
              <div className="space-y-2 min-h-[120px]">
                {cards.map((b) => (
                  <div
                    key={b.id}
                    draggable
                    onDragStart={() => setDraggingId(b.id)}
                    className="cursor-grab rounded-md border border-zinc-200 bg-white p-3 shadow-xs hover:border-zinc-300 active:cursor-grabbing"
                  >
                    <Link href={`/prospects/${b.id}`} className="text-xs font-semibold text-zinc-900 hover:text-rose-700">
                      {b.name}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      {b.city}, {b.country_code} · {formatLabel(b.niche)}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-semibold text-white">
                        {b.lead_score}
                      </span>
                      <span className="text-zinc-400">
                        {b.demo_projects_count || 0} demo · {b.outreach_drafts_count || 0} draft
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
