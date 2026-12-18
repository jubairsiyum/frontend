"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { Business, PaginatedResponse } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export default function AuditsPage() {
  const [items, setItems] = useState<Business[]>([]);

  useEffect(() => {
    apiFetch<PaginatedResponse<Business>>("/businesses?per_page=50")
      .then((res) => setItems(res.data))
      .catch(() => {});
  }, []);

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Website Audits</h1>
        <p className="text-xs text-zinc-500">
          SSRF-protected passive HTML checks respecting robots.txt, strict timeouts, size limits, and redirect validation.
        </p>
      </div>
      <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
            <tr>
              <th className="px-4 py-2.5">Business</th>
              <th className="px-4 py-2.5">Website URL</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Last Scanned</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {items.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-2.5 font-medium">
                  <Link href={`/prospects/${b.id}`} className="hover:text-rose-700">{b.name}</Link>
                </td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-600">{b.website_url || "None in sources"}</td>
                <td className="px-4 py-2.5"><StatusBadge status={b.website_status} /></td>
                <td className="px-4 py-2.5 text-zinc-500">{b.latest_audit?.scanned_at ? formatDateTime(b.latest_audit.scanned_at) : "Not scanned yet"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
