"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ArrowLeft, Ban, CheckCircle2, ExternalLink, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DemoRenderer } from "@/components/DemoRenderer";
import { Badge, ConfidenceBadge, StatusBadge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { Business } from "@/lib/types";
import { formatDateTime, formatLabel } from "@/lib/utils";

const TABS = [
  "Overview",
  "Research",
  "Audit",
  "Opportunities",
  "Demo",
  "Outreach",
  "Compliance",
  "Activity",
] as const;

type Tab = (typeof TABS)[number];

function ProspectWorkspaceInner() {
  const params = useParams();
  const id = String(params.id);
  const [business, setBusiness] = useState<Business | null>(null);
  const [tab, setTab] = useState<Tab>("Overview");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Demo generation form
  const [templateKey, setTemplateKey] = useState("restaurant-modern");
  const [demoLang, setDemoLang] = useState<"en" | "de">("en");
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);

  // Compliance review form
  const [legalEntity, setLegalEntity] = useState("unknown");
  const [lawfulBasis, setLawfulBasis] = useState("unreviewed");
  const [privacyNotice, setPrivacyNotice] = useState(false);

  // Note / Task form
  const [noteText, setNoteText] = useState("");
  const [taskTitle, setTaskTitle] = useState("");

  const load = useCallback(() => {
    apiFetch<{ business: Business }>(`/businesses/${id}`)
      .then((res) => {
        setBusiness(res.business);
        setDemoLang(res.business.country_code === "DE" ? "de" : "en");
        if (["barbershop", "salon"].includes(res.business.niche || "")) {
          setTemplateKey("barber-premium");
        }
      })
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setNotice(null);
    setError(null);
    try {
      await fn();
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusy(null);
    }
  };

  if (!business) {
    return (
      <AppShell>
        {error ? (
          <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>
        ) : (
          <p className="text-sm text-zinc-500">Loading prospect workspace…</p>
        )}
      </AppShell>
    );
  }

  const latestReport = business.ai_research_reports?.[0];
  const latestAudit = business.audits?.[0];
  const latestDemo = business.demo_projects?.[0];

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/prospects" className="mb-1 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to prospects
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">{business.name}</h1>
            <StatusBadge status={business.lead_status} />
            <span className="inline-flex h-6 items-center rounded bg-zinc-900 px-2 text-xs font-semibold text-white">
              Score {business.lead_score}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            {formatLabel(business.category)} · {business.city}, {business.country_code}
            {business.source_url && (
              <>
                {" · "}
                <a href={business.source_url} target="_blank" rel="noreferrer" className="underline hover:text-zinc-800">
                  OSM Source <ExternalLink className="inline h-3 w-3" />
                </a>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            disabled={!!busy}
            onClick={() =>
              runAction("audit", async () => {
                await apiFetch(`/businesses/${id}/audit`, { method: "POST" });
                setNotice("Safe website audit completed and opportunities refreshed.");
              })
            }
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-50"
          >
            {busy === "audit" ? "Auditing…" : "Run Audit"}
          </button>
          <button
            disabled={!!busy}
            onClick={() =>
              runAction("research", async () => {
                await apiFetch(`/businesses/${id}/research`, { method: "POST" });
                setNotice("Research report generated.");
              })
            }
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-50"
          >
            <Sparkles className="mr-1 inline h-3.5 w-3.5 text-rose-700" />
            {busy === "research" ? "Researching…" : "Run Research"}
          </button>
          <button
            disabled={!!busy}
            onClick={() =>
              runAction("verify", async () => {
                await apiFetch(`/businesses/${id}/verify`, { method: "POST" });
                setNotice("Prospect verified and qualified.");
              })
            }
            className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-50"
          >
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
            Verify & Qualify
          </button>
          <button
            disabled={!!busy}
            onClick={() =>
              runAction("dnc", async () => {
                await apiFetch(`/businesses/${id}/do-not-contact`, { method: "POST" });
                setNotice("Marked Do Not Contact across all channels.");
              })
            }
            className="rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100 disabled:opacity-50"
          >
            <Ban className="mr-1 inline h-3.5 w-3.5" />
            Do Not Contact
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-zinc-200">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap border-b-2 px-3.5 py-2 text-xs font-medium transition ${
              tab === t
                ? "border-rose-700 text-rose-800"
                : "border-transparent text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "Overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-lg border border-zinc-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold">Business Profile & Evidence</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div><dt className="text-zinc-500">Address</dt><dd className="font-medium">{business.address || "—"} {business.postcode || ""}</dd></div>
              <div><dt className="text-zinc-500">Website Status</dt><dd className="mt-0.5"><StatusBadge status={business.website_status} /></dd></div>
              <div><dt className="text-zinc-500">Website URL</dt><dd className="font-medium break-all">{business.website_url || "Not listed in OSM"}</dd></div>
              <div><dt className="text-zinc-500">Email</dt><dd className="font-medium">{business.email || "—"}</dd></div>
              <div><dt className="text-zinc-500">Phone</dt><dd className="font-medium">{business.phone || "—"}</dd></div>
              <div><dt className="text-zinc-500">Opening Hours</dt><dd className="font-medium">{business.opening_hours?.raw || "—"}</dd></div>
            </dl>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5">
            <h2 className="text-sm font-semibold">Explainable Lead Score ({business.lead_score}/100)</h2>
            <p className="mt-1 text-[11px] text-zinc-500">
              Prioritisation only — never overrides legal compliance gates.
            </p>
            <div className="mt-3 space-y-2 text-xs">
              {Object.entries(business.lead_score_breakdown?.components || {}).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <span className="text-zinc-600">{formatLabel(k)}</span>
                  <span className="font-semibold">+{v}</span>
                </div>
              ))}
              {(business.lead_score_breakdown?.penalties || []).map((p, idx) => (
                <div key={idx} className="flex items-center justify-between text-rose-700">
                  <span>{p.reason}</span>
                  <span className="font-semibold">{p.points}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "Research" && (
        <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Structured Research Report</h2>
            {latestReport && <Badge variant="neutral">{latestReport.provider} · {latestReport.status}</Badge>}
          </div>
          {!latestReport?.structured_result ? (
            <p className="text-xs text-zinc-500">No research report yet. Click &ldquo;Run Research&rdquo; above (works in manual mode without an AI key).</p>
          ) : (
            <div className="space-y-4 text-xs">
              <p className="text-sm text-zinc-800">{latestReport.structured_result.business_summary}</p>
              <div>
                <h3 className="font-semibold mb-2">Verified Facts</h3>
                <ul className="space-y-1.5">
                  {latestReport.structured_result.verified_facts.map((f, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 rounded bg-zinc-50 px-3 py-2">
                      <span>{f.fact}</span>
                      <ConfidenceBadge confidence={f.confidence} />
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-amber-800">Unknowns (Must Verify)</h3>
                <ul className="list-disc pl-5 space-y-1 text-zinc-700">
                  {latestReport.structured_result.unknowns.map((u, i) => (
                    <li key={i}>{u}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                <p className="font-semibold">Suggested Outreach Angle</p>
                <p className="mt-1 text-zinc-700">{latestReport.structured_result.outreach_angle}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "Audit" && (
        <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
            <h2 className="text-sm font-semibold">Latest Safe Website Audit</h2>
            {latestAudit && <StatusBadge status={latestAudit.status} />}
          </div>
          {!latestAudit ? (
            <p className="px-4 py-6 text-xs text-zinc-500">No audit run yet. Click &ldquo;Run Audit&rdquo; to inspect safely with SSRF protection.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-2">Check</th>
                  <th className="px-4 py-2">Result</th>
                  <th className="px-4 py-2">Evidence</th>
                  <th className="px-4 py-2">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {(latestAudit.audit_results || []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-zinc-500">
                      {latestAudit.error_message || "No website URL available to scan."}
                    </td>
                  </tr>
                )}
                {(latestAudit.audit_results || []).map((c, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2.5 font-medium">{formatLabel(c.name)}</td>
                    <td className="px-4 py-2.5">{formatLabel(c.result)}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-600 break-all">{c.snippet || "—"}</td>
                    <td className="px-4 py-2.5"><ConfidenceBadge confidence={c.confidence} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "Opportunities" && (
        <div className="space-y-3">
          {(business.opportunities || []).map((opp) => (
            <div key={opp.id} className="rounded-lg border border-zinc-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">{opp.title}</h3>
                  <p className="text-xs text-zinc-500">Offer: {formatLabel(opp.recommended_offer)} · Score {opp.score}</p>
                </div>
                <div className="flex items-center gap-2">
                  <ConfidenceBadge confidence={opp.confidence} />
                  <StatusBadge status={opp.status} />
                </div>
              </div>
              <p className="mt-2 text-xs text-zinc-700">{opp.reason}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "Demo" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3 rounded-lg border border-zinc-200 bg-white p-4">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600">Template</label>
              <select
                value={templateKey}
                onChange={(e) => setTemplateKey(e.target.value)}
                className="mt-1 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs"
              >
                <option value="restaurant-modern">Restaurant Modern</option>
                <option value="restaurant-classic">Restaurant Classic</option>
                <option value="barber-premium">Barber Premium</option>
                <option value="barber-minimal">Barber Minimal</option>
                <option value="pos-dashboard">POS Dashboard</option>
                <option value="crm-dashboard">CRM Dashboard</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600">Language</label>
              <select
                value={demoLang}
                onChange={(e) => setDemoLang(e.target.value as "en" | "de")}
                className="mt-1 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs"
              >
                <option value="en">English (UK)</option>
                <option value="de">Deutsch (DE)</option>
              </select>
            </div>
            <button
              disabled={!!busy}
              onClick={() =>
                runAction("demo", async () => {
                  const res = await apiFetch<{ preview_url: string }>(`/businesses/${id}/demos`, {
                    method: "POST",
                    body: JSON.stringify({ template_key: templateKey, language: demoLang, expiry_days: 14 }),
                  });
                  setLastPreviewUrl(res.preview_url);
                  setNotice("Private concept demo generated with unguessable token and 14-day expiry.");
                })
              }
              className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
            >
              {busy === "demo" ? "Generating…" : "Generate Concept Demo"}
            </button>
            {lastPreviewUrl && (
              <a
                href={lastPreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
              >
                Open Private Preview <ExternalLink className="ml-1 inline h-3 w-3" />
              </a>
            )}
          </div>

          {latestDemo && (
            <DemoRenderer
              templateKey={latestDemo.template_key}
              content={latestDemo.content}
              theme={latestDemo.theme}
            />
          )}
        </div>
      )}

      {tab === "Outreach" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 rounded-lg border border-zinc-200 bg-white p-4">
            <button
              disabled={!!busy}
              onClick={() =>
                runAction("draft-email", async () => {
                  await apiFetch(`/businesses/${id}/outreach-drafts`, {
                    method: "POST",
                    body: JSON.stringify({
                      channel: "email",
                      language: business.country_code === "DE" ? "de" : "en",
                      demo_project_id: latestDemo?.id,
                      demo_url: lastPreviewUrl || undefined,
                    }),
                  });
                  setNotice("Outreach draft created and evaluated against compliance rules.");
                })
              }
              className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
            >
              + Generate Email Draft ({business.country_code === "DE" ? "DE" : "EN"})
            </button>
            <Link href="/outreach" className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-zinc-50">
              Manage All Drafts
            </Link>
          </div>

          {(business.outreach_drafts || []).map((d) => (
            <div key={d.id} className="rounded-lg border border-zinc-200 bg-white p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{d.subject || `Draft #${d.id} (${d.channel})`}</p>
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.status} />
                  {d.compliance_review && <StatusBadge status={d.compliance_review.eligibility} />}
                </div>
              </div>
              {d.compliance_review && (
                <p className="rounded bg-zinc-50 px-3 py-2 text-[11px] text-zinc-700 border border-zinc-200">
                  <strong>Compliance gate ({d.compliance_review.policy_version}):</strong> {d.compliance_review.reason}
                </p>
              )}
              <pre className="whitespace-pre-wrap rounded border border-zinc-100 bg-zinc-50 p-3 font-sans text-xs text-zinc-800">
                {d.body}
              </pre>
            </div>
          ))}
        </div>
      )}

      {tab === "Compliance" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-3 text-xs">
            <h2 className="text-sm font-semibold">Run Compliance Evaluation</h2>
            <div>
              <label className="block font-medium text-zinc-700">Legal Entity Type</label>
              <select
                value={legalEntity}
                onChange={(e) => setLegalEntity(e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5"
              >
                <option value="unknown">Unknown (Blocked in UK)</option>
                <option value="limited_company">Limited Company (Corporate - UK)</option>
                <option value="llp">LLP (Corporate - UK)</option>
                <option value="sole_trader">Sole Trader (Individual - Consent Required)</option>
                <option value="partnership">Partnership (Consent Required)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-zinc-700">Lawful Basis Review (UK GDPR)</label>
              <select
                value={lawfulBasis}
                onChange={(e) => setLawfulBasis(e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5"
              >
                <option value="unreviewed">Unreviewed</option>
                <option value="approved">Approved by Reviewer</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={privacyNotice}
                onChange={(e) => setPrivacyNotice(e.target.checked)}
              />
              <span>Sender identity & privacy notice delivery confirmed</span>
            </label>
            <button
              disabled={!!busy}
              onClick={() =>
                runAction("compliance", async () => {
                  await apiFetch(`/businesses/${id}/compliance-reviews`, {
                    method: "POST",
                    body: JSON.stringify({
                      channel: "email",
                      legal_entity_type: legalEntity,
                      lawful_basis_status: lawfulBasis,
                      privacy_notice_delivered: privacyNotice,
                    }),
                  });
                  setNotice("Compliance review recorded.");
                })
              }
              className="rounded-md bg-rose-700 px-3 py-1.5 font-medium text-white hover:bg-rose-800"
            >
              Evaluate Email Eligibility
            </button>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 space-y-2.5 text-xs">
            <h2 className="text-sm font-semibold">Review History</h2>
            {(business.compliance_reviews || []).map((r) => (
              <div key={r.id} className="rounded border border-zinc-200 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold uppercase">{r.channel} · {r.country_code}</span>
                  <StatusBadge status={r.eligibility} />
                </div>
                <p className="mt-1 text-zinc-700">{r.reason}</p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  Entity: {formatLabel(r.legal_entity_type)} · Consent: {formatLabel(r.consent_status)} · Policy {r.policy_version}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "Activity" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3">
            <h2 className="text-sm font-semibold">Add Note / Reply Summary</h2>
            <div className="flex gap-2">
              <input
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Log call note, reply summary, or next step…"
                className="flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs"
              />
              <button
                onClick={() =>
                  noteText.trim() &&
                  runAction("note", async () => {
                    await apiFetch(`/businesses/${id}/activities`, {
                      method: "POST",
                      body: JSON.stringify({ activity_type: "note", description: noteText }),
                    });
                    setNoteText("");
                  })
                }
                className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white"
              >
                Add
              </button>
            </div>
            <h3 className="text-xs font-semibold pt-2">Add Follow-up Task</h3>
            <div className="flex gap-2">
              <input
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Verify legal entity on Companies House"
                className="flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs"
              />
              <button
                onClick={() =>
                  taskTitle.trim() &&
                  runAction("task", async () => {
                    await apiFetch(`/businesses/${id}/tasks`, {
                      method: "POST",
                      body: JSON.stringify({ title: taskTitle }),
                    });
                    setTaskTitle("");
                  })
                }
                className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium"
              >
                Create
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4">
            <h2 className="text-sm font-semibold mb-2">Timeline</h2>
            <ul className="space-y-2 text-xs">
              {(business.activities || []).map((a) => (
                <li key={a.id} className="border-b border-zinc-100 pb-2">
                  <p className="text-zinc-800">{a.description}</p>
                  <p className="text-[11px] text-zinc-400">{formatDateTime(a.created_at)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function ProspectWorkspacePage() {
  return (
    <Suspense fallback={<AppShell><p className="text-sm text-zinc-500">Loading prospect workspace…</p></AppShell>}>
      <ProspectWorkspaceInner />
    </Suspense>
  );
}
