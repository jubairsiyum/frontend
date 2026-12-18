"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse, SearchJob } from "@/lib/types";
import { formatDateTime, formatLabel } from "@/lib/utils";

export default function DiscoverPage() {
  const [country, setCountry] = useState("GB");
  const [city, setCity] = useState("Cambridge");
  const [areaQuery, setAreaQuery] = useState("Cambridge");
  const [niche, setNiche] = useState("restaurant");
  const [limit, setLimit] = useState(25);
  const [provider, setProvider] = useState("osm_mock");
  const [confirmArea, setConfirmArea] = useState(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<SearchJob[]>([]);

  const loadJobs = () => {
    apiFetch<{ jobs: PaginatedResponse<SearchJob> }>("/discovery/jobs")
      .then((res) => setJobs(res.jobs.data))
      .catch(() => {});
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setRunning(true);
    try {
      const res = await apiFetch<{ job: SearchJob; attribution: string }>("/discovery/search", {
        method: "POST",
        body: JSON.stringify({
          country_code: country,
          city,
          area_query: areaQuery,
          niche,
          limit,
          provider,
          confirm_area: confirmArea,
        }),
      });
      setMessage(
        `Job #${res.job.id} (${res.job.status}): ${res.job.records_found} found, ${res.job.records_new} new, ${res.job.records_duplicate} duplicate. ${res.attribution}`
      );
      loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Discovery search failed.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-5">
        <h1 className="text-xl font-semibold tracking-tight">Discover Businesses</h1>
        <p className="text-xs text-zinc-500">
          Bounded OpenStreetMap (Overpass) discovery — no Google Places API or bulk Nominatim queries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4 h-fit"
        >
          <h2 className="text-sm font-semibold">Search Parameters</h2>

          <div>
            <label className="block text-xs font-medium text-zinc-700">Country</label>
            <select
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                if (e.target.value === "DE") {
                  setCity("Berlin");
                  setAreaQuery("Berlin");
                } else {
                  setCity("Cambridge");
                  setAreaQuery("Cambridge");
                }
              }}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              <option value="GB">United Kingdom (GB)</option>
              <option value="DE">Germany (DE)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700">City / Town</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setAreaQuery(e.target.value);
              }}
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700">
              Administrative Area Confirmation Name
            </label>
            <input
              type="text"
              required
              value={areaQuery}
              onChange={(e) => setAreaQuery(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              Exact OSM administrative boundary name to avoid querying the wrong city.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700">Niche</label>
              <select
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="restaurant">Restaurants</option>
                <option value="cafe">Cafes</option>
                <option value="bar">Bars & Pubs</option>
                <option value="barbershop">Barbershops / Hairdressers</option>
                <option value="salon">Hair & Beauty Salons</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700">Max Records</label>
              <input
                type="number"
                min={1}
                max={100}
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700">Data Source Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              <option value="osm_mock">Local Sample OSM Fixtures (no external call)</option>
              <option value="overpass">Live Overpass API (bounded & rate-limited)</option>
            </select>
          </div>

          <label className="flex items-start gap-2 text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={confirmArea}
              onChange={(e) => setConfirmArea(e.target.checked)}
              required
              className="mt-0.5 rounded border-zinc-300"
            />
            <span>
              I confirm the selected administrative area ({areaQuery}, {country}) and understand OSM data is community-maintained and not exhaustive.
            </span>
          </label>

          {error && (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {message}{" "}
              <Link href="/prospects" className="font-semibold underline">
                View prospects
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={running}
            className="w-full rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800 disabled:opacity-50"
          >
            {running ? "Running Discovery…" : "Start Bounded Search"}
          </button>

          <p className="text-[11px] text-zinc-500">
            Attribution: © OpenStreetMap contributors (ODbL). Public Nominatim bulk geocoding is disabled by policy.
          </p>
        </form>

        <div className="lg:col-span-2 rounded-lg border border-zinc-200 bg-white overflow-hidden">
          <div className="border-b border-zinc-100 px-4 py-3">
            <h2 className="text-sm font-semibold">Search Job History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-2.5">Area</th>
                  <th className="px-4 py-2.5">Niche</th>
                  <th className="px-4 py-2.5">Provider</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Results</th>
                  <th className="px-4 py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {jobs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                      No search jobs run yet. Start your first bounded search on the left.
                    </td>
                  </tr>
                )}
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="px-4 py-2.5 font-medium">
                      {job.city}, {job.country_code}
                    </td>
                    <td className="px-4 py-2.5">{formatLabel(job.niche)}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px]">{job.provider}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-4 py-2.5">
                      {job.records_found} found ({job.records_new} new, {job.records_duplicate} dup)
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500">{formatDateTime(job.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
