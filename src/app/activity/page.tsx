"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { Activity, PaginatedResponse } from "@/lib/types";
import { formatDateTime, formatLabel } from "@/lib/utils";

export default function ActivityLogsPage() {
  const [items, setItems] = useState<Activity[]>([]);

  useEffect(() => {
    apiFetch<{ activities: PaginatedResponse<Activity> }>("/activities")
      .then((res) => setItems(res.activities.data))
      .catch(() => {});
  }, []);

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Activity Logs</h1>
        <p className="text-xs text-zinc-500">Audit trail of discovery runs, verifications, demo actions, approvals, and blocked/sent attempts.</p>
      </div>
      <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
            <tr>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Description</th>
              <th className="px-4 py-2.5">Business</th>
              <th className="px-4 py-2.5">Actor</th>
              <th className="px-4 py-2.5">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {items.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-2.5"><Badge variant="neutral">{formatLabel(a.activity_type)}</Badge></td>
                <td className="px-4 py-2.5 text-zinc-800">{a.description}</td>
                <td className="px-4 py-2.5 text-zinc-500">{a.business?.name || "—"}</td>
                <td className="px-4 py-2.5 text-zinc-500">{a.user?.name || "System"}</td>
                <td className="px-4 py-2.5 text-zinc-400 whitespace-nowrap">{formatDateTime(a.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
