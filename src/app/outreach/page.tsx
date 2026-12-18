"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Send, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { OutreachDraft, PaginatedResponse } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export default function OutreachPage() {
  const [drafts, setDrafts] = useState<OutreachDraft[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    apiFetch<PaginatedResponse<OutreachDraft>>("/outreach-drafts")
      .then((res) => setDrafts(res.data))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const copyDraft = async (d: OutreachDraft) => {
    const text = d.subject ? `Subject: ${d.subject}\n\n${d.body}` : d.body;
    await navigator.clipboard.writeText(text);
    setCopiedId(d.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const approve = async (id: number) => {
    setNotice(null);
    setError(null);
    try {
      await apiFetch(`/outreach-drafts/${id}/approve`, { method: "POST" });
      setNotice(`Draft #${id} approved and locked to exact content hash.`);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Approval blocked.");
    }
  };

  const send = async (id: number) => {
    setNotice(null);
    setError(null);
    try {
      const res = await apiFetch<{ message: string }>(`/outreach-drafts/${id}/send`, { method: "POST" });
      setNotice(res.message);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Send blocked by server-side gate.");
    }
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Outreach Drafts</h1>
        <p className="text-xs text-zinc-500">
          Drafts only by default. Sending enforces country compliance (DE UWG §7 / UK PECR / WhatsApp Policy), suppression, and human approval server-side.
        </p>
      </div>

      {notice && <div className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800">{notice}</div>}
      {error && <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-800">{error}</div>}

      <div className="space-y-4">
        {drafts.length === 0 && (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500">
            No outreach drafts yet. Open a prospect workspace to draft a message.
          </div>
        )}

        {drafts.map((d) => {
          const isEligible = d.compliance_review?.eligibility === "eligible";
          return (
            <div key={d.id} className="rounded-lg border border-zinc-200 bg-white p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">
                    {d.business?.name || `Business #${d.business_id}`}{" "}
                    <span className="font-normal text-zinc-500">
                      ({d.business?.country_code} · {d.channel.toUpperCase()} · {d.language.toUpperCase()})
                    </span>
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    To: {d.recipient_value || "No contact value"} · Updated {formatDateTime(d.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.status} />
                  {d.compliance_review && <StatusBadge status={d.compliance_review.eligibility} />}
                </div>
              </div>

              {d.compliance_review && (
                <div
                  className={`flex items-start gap-2 rounded-md border px-3 py-2 text-[11px] ${
                    isEligible
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-rose-200 bg-rose-50 text-rose-900"
                  }`}
                >
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Gate reason (policy {d.compliance_review.policy_version}):</strong>{" "}
                    {d.compliance_review.reason}
                  </span>
                </div>
              )}

              {d.subject && (
                <p className="text-xs font-medium text-zinc-800">
                  <span className="text-zinc-500">Subject:</span> {d.subject}
                </p>
              )}

              <pre className="whitespace-pre-wrap rounded-md border border-zinc-200 bg-zinc-50 p-3 font-sans text-xs text-zinc-800 leading-relaxed">
                {d.body}
              </pre>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  onClick={() => copyDraft(d)}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  {copiedId === d.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === d.id ? "Copied" : "Copy Draft"}
                </button>
                <button
                  onClick={() => approve(d.id)}
                  disabled={!isEligible || d.status === "sent"}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-800 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Approve
                </button>
                <button
                  onClick={() => send(d.id)}
                  disabled={!isEligible || d.status !== "approved"}
                  className="inline-flex items-center gap-1 rounded-md bg-rose-700 px-3 py-1.5 font-medium text-white hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" /> Send (Gate Enforced)
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
