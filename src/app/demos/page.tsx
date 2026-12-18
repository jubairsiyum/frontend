"use client";

import { useEffect, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DemoRenderer } from "@/components/DemoRenderer";
import { StatusBadge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { DemoProject, PaginatedResponse } from "@/lib/types";
import { formatDate, formatLabel } from "@/lib/utils";

export default function DemosPage() {
  const [demos, setDemos] = useState<DemoProject[]>([]);
  const [selected, setSelected] = useState<DemoProject | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [headline, setHeadline] = useState("");
  const [subheadline, setSubheadline] = useState("");
  const [accent, setAccent] = useState("#be123c");
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    apiFetch<PaginatedResponse<DemoProject>>("/demos")
      .then((res) => {
        setDemos(res.data);
        if (!selected && res.data.length > 0) {
          selectDemo(res.data[0]);
        }
      })
      .catch(() => {});
  };

  const selectDemo = (d: DemoProject) => {
    setSelected(d);
    const hero = (d.content.hero || {}) as { headline?: string; subheadline?: string };
    setHeadline(hero.headline || "");
    setSubheadline(hero.subheadline || "");
    setAccent(d.theme?.accent || "#be123c");
    setNotice(null);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveEdits = async () => {
    if (!selected) return;
    const updatedContent = {
      ...selected.content,
      hero: {
        ...((selected.content.hero as Record<string, unknown>) || {}),
        headline,
        subheadline,
      },
    };
    const updatedTheme = { ...(selected.theme || {}), accent };
    const res = await apiFetch<{ demo: DemoProject }>(`/demos/${selected.id}`, {
      method: "PATCH",
      body: JSON.stringify({ content: updatedContent, theme: updatedTheme }),
    });
    setSelected({ ...selected, content: res.demo.content, theme: res.demo.theme });
    setNotice("Demo content and theme saved.");
    load();
  };

  const action = async (verb: "approve" | "disable") => {
    if (!selected) return;
    await apiFetch(`/demos/${selected.id}/${verb}`, { method: "POST" });
    setNotice(`Demo ${verb}d.`);
    load();
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Demo Studio</h1>
        <p className="text-xs text-zinc-500">
          Edit validated JSON templates, preview desktop & mobile, and manage private expiring links. No AI-generated code executes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Sidebar list */}
        <div className="lg:col-span-3 space-y-2">
          {demos.length === 0 && (
            <div className="rounded-lg border border-zinc-200 bg-white p-4 text-xs text-zinc-500">
              No demos yet. Open a prospect and click Generate Concept Demo.
            </div>
          )}
          {demos.map((d) => (
            <button
              key={d.id}
              onClick={() => selectDemo(d)}
              className={`w-full rounded-lg border p-3 text-left text-xs transition ${
                selected?.id === d.id
                  ? "border-rose-600 bg-rose-50/40"
                  : "border-zinc-200 bg-white hover:border-zinc-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold truncate">{d.business?.name || `Demo #${d.id}`}</span>
                <StatusBadge status={d.status} />
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                {formatLabel(d.template_key)} · {d.language.toUpperCase()} · Exp {formatDate(d.expires_at)}
              </p>
            </button>
          ))}
        </div>

        {/* Editor + Live Preview */}
        <div className="lg:col-span-9 space-y-4">
          {selected && (
            <>
              <div className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5 rounded-md border border-zinc-300 p-0.5">
                    <button
                      onClick={() => setDevice("desktop")}
                      className={`rounded px-2.5 py-1 text-xs ${device === "desktop" ? "bg-zinc-900 text-white" : "text-zinc-600"}`}
                    >
                      <Monitor className="inline h-3.5 w-3.5 mr-1" /> Desktop
                    </button>
                    <button
                      onClick={() => setDevice("mobile")}
                      className={`rounded px-2.5 py-1 text-xs ${device === "mobile" ? "bg-zinc-900 text-white" : "text-zinc-600"}`}
                    >
                      <Smartphone className="inline h-3.5 w-3.5 mr-1" /> Mobile
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={saveEdits} className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white">
                      Save Edits
                    </button>
                    <button onClick={() => action("approve")} className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white">
                      Approve
                    </button>
                    <button onClick={() => action("disable")} className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700">
                      Disable
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-600">Headline</label>
                    <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-600">Subheadline</label>
                    <input value={subheadline} onChange={(e) => setSubheadline(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-600">Accent Color</label>
                    <div className="mt-1 flex items-center gap-2">
                      <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-zinc-300" />
                      <input value={accent} onChange={(e) => setAccent(e.target.value)} className="flex-1 rounded border border-zinc-300 px-2.5 py-1.5 font-mono" />
                    </div>
                  </div>
                </div>

                {notice && <p className="text-xs text-emerald-700 font-medium">{notice}</p>}
              </div>

              <DemoRenderer
                templateKey={selected.template_key}
                content={{
                  ...selected.content,
                  hero: {
                    ...((selected.content.hero as Record<string, unknown>) || {}),
                    headline,
                    subheadline,
                  },
                }}
                theme={{ ...(selected.theme || {}), accent }}
                device={device}
              />
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
