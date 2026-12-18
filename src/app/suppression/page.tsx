"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse, SuppressionEntry } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export default function SuppressionPage() {
  const [entries, setEntries] = useState<SuppressionEntry[]>([]);
  const [contactValue, setContactValue] = useState("");
  const [channel, setChannel] = useState("all");
  const [reason, setReason] = useState("Opt-out / unsubscribe request");
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    apiFetch<{ entries: PaginatedResponse<SuppressionEntry> }>("/suppression")
      .then((res) => setEntries(res.entries.data))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    await apiFetch("/suppression", {
      method: "POST",
      body: JSON.stringify({ contact_value: contactValue, channel, reason }),
    });
    setContactValue("");
    setNotice("Contact hashed and added to suppression list.");
    load();
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Suppression List</h1>
        <p className="text-xs text-zinc-500">
          Contact values are stored as SHA-256 hashes (with masked preview) to block re-contact while minimising personal data retention.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form onSubmit={add} className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3 h-fit text-xs">
          <h2 className="text-sm font-semibold">Add Suppression Entry</h2>
          <div>
            <label className="block font-medium text-zinc-700">Email or Phone Number</label>
            <input required value={contactValue} onChange={(e) => setContactValue(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5" placeholder="name@business.example" />
          </div>
          <div>
            <label className="block font-medium text-zinc-700">Channel</label>
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5">
              <option value="all">All Channels</option>
              <option value="email">Email Only</option>
              <option value="whatsapp">WhatsApp Only</option>
              <option value="phone">Phone Only</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-zinc-700">Reason</label>
            <input required value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5" />
          </div>
          <button className="w-full rounded-md bg-rose-700 px-3 py-2 font-medium text-white hover:bg-rose-800">
            Add to Suppression List
          </button>
          {notice && <p className="text-emerald-700 font-medium">{notice}</p>}
        </form>

        <div className="lg:col-span-2 rounded-lg border border-zinc-200 bg-white overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Masked Value</th>
                <th className="px-4 py-2.5">Channel</th>
                <th className="px-4 py-2.5">Reason</th>
                <th className="px-4 py-2.5">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {entries.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-zinc-500">Suppression list is empty.</td></tr>
              )}
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-4 py-2.5 font-mono">{entry.contact_value_masked || "—"}</td>
                  <td className="px-4 py-2.5"><Badge variant="danger">{entry.channel}</Badge></td>
                  <td className="px-4 py-2.5">{entry.reason}</td>
                  <td className="px-4 py-2.5 text-zinc-500">{formatDateTime(entry.added_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
