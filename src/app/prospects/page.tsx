"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { Business, PaginatedResponse } from "@/lib/types";
import { formatLabel } from "@/lib/utils";

export default function ProspectsPage() {
  const [items, setItems] = useState<Business[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("");
  const [niche, setNiche] = useState("");
  const [websiteStatus, setWebsiteStatus] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (country) params.set("country_code", country);
    if (niche) params.set("niche", niche);
    if (websiteStatus) params.set("website_status", websiteStatus);
    apiFetch<PaginatedResponse<Business>>(`/businesses?${params.toString()}`)
      .then((res) => {
        setItems(res.data);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  }, [q, country, niche, websiteStatus]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Prospects ({total})</h1>
          <p className="text-xs text-zinc-500">
            Review discovered businesses, website status evidence, and explainable lead scores.
          </p>
        </div>
        <Link
          href="/discover"
          className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
        >
          + Run Discovery
        </Link>
      </div>

      {/* Compact Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-white p-3">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, city, postcode…"
            className="w-full rounded-md border border-zinc-300 pl-8 pr-3 py-1.5 text-xs focus:border-rose-600 focus:outline-none"
          />
        </div>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All countries</option>
          <option value="GB">United Kingdom</option>
          <option value="DE">Germany</option>
        </select>
        <select
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All niches</option>
          <option value="restaurant">Restaurants</option>
          <option value="cafe">Cafes</option>
          <option value="bar">Bars & Pubs</option>
          <option value="barbershop">Barbershops</option>
          <option value="salon">Salons</option>
        </select>
        <select
          value={websiteStatus}
          onChange={(e) => setWebsiteStatus(e.target.value)}
          className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="">All website statuses</option>
          <option value="no_website_found_in_sources">No website found in sources</option>
          <option value="website_found">Website found</option>
          <option value="website_redirects_to_social">Redirects to social</option>
          <option value="website_unreachable">Unreachable</option>
          <option value="website_requires_manual_review">Needs manual review</option>
        </select>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Business</th>
                <th className="px-4 py-2.5">Location</th>
                <th className="px-4 py-2.5">Website Status</th>
                <th className="px-4 py-2.5">Contacts</th>
                <th className="px-4 py-2.5">Score</th>
                <th className="px-4 py-2.5">Stage</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-400">
                    Loading prospects…
                  </td>
                </tr>
              )}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                    No prospects match your filters.
                  </td>
                </tr>
              )}
              {items.map((b) => (
                <tr key={b.id} className="hover:bg-zinc-50/60">
                  <td className="px-4 py-3">
                    <Link href={`/prospects/${b.id}`} className="font-semibold text-zinc-900 hover:text-rose-700">
                      {b.name}
                    </Link>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{formatLabel(b.category)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span>{b.city}</span>
                    <span className="ml-1.5 text-[11px] text-zinc-400">{b.country_code}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.website_status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {b.email && <Badge variant="info">Email</Badge>}
                      {b.phone && <Badge variant="neutral">Phone</Badge>}
                      {!b.email && !b.phone && <span className="text-zinc-400">None</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex h-6 min-w-8 items-center justify-center rounded bg-zinc-900 px-1.5 text-[11px] font-semibold text-white">
                      {b.lead_score}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.lead_status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/prospects/${b.id}`}
                      className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
