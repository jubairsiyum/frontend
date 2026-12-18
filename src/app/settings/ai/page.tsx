"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

export default function AiSettingsPage() {
  const [provider, setProvider] = useState("manual");
  const [baseUrl, setBaseUrl] = useState("https://api.openai.com/v1");
  const [model, setModel] = useState("gpt-4o-mini");
  const [apiKey, setApiKey] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ integrations: Array<{ provider: string; enabled: boolean; has_credentials: boolean; config: Record<string, string> }> }>("/settings")
      .then((res) => {
        const ai = res.integrations.find((i) => i.provider === "ai");
        if (ai) {
          setEnabled(ai.enabled);
          setHasKey(ai.has_credentials);
          setProvider(ai.config.provider || "manual");
          setBaseUrl(ai.config.base_url || "https://api.openai.com/v1");
          setModel(ai.config.model || "gpt-4o-mini");
        }
      })
      .catch(() => {});
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    await apiFetch("/settings/integrations/ai", {
      method: "PUT",
      body: JSON.stringify({
        enabled,
        config: { provider, base_url: baseUrl, model },
        credentials: apiKey ? { api_key: apiKey } : undefined,
      }),
    });
    setApiKey("");
    setHasKey(true);
    setNotice("AI provider settings saved. API keys are encrypted at rest and never returned to the browser.");
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">AI Settings</h1>
        <p className="text-xs text-zinc-500">
          ProspectPilot works fully in manual deterministic mode without an AI key. Optional OpenAI-compatible provider supported.
        </p>
      </div>
      <form onSubmit={save} className="max-w-xl rounded-lg border border-zinc-200 bg-white p-5 space-y-4 text-xs">
        <label className="flex items-center gap-2 font-medium">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Enable AI Provider Integration
        </label>
        <div>
          <label className="block font-medium text-zinc-700">Provider Mode</label>
          <select value={provider} onChange={(e) => setProvider(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2">
            <option value="manual">Manual Deterministic (No API key needed)</option>
            <option value="openai_compatible">OpenAI-Compatible API</option>
            <option value="local">Local OpenAI-Compatible Endpoint</option>
          </select>
        </div>
        <div>
          <label className="block font-medium text-zinc-700">Base URL</label>
          <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </div>
        <div>
          <label className="block font-medium text-zinc-700">Model</label>
          <input value={model} onChange={(e) => setModel(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </div>
        <div>
          <label className="block font-medium text-zinc-700">
            API Key {hasKey && <span className="text-emerald-700">(Stored encrypted — leave blank to keep)</span>}
          </label>
          <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..." className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </div>
        <button className="rounded-md bg-rose-700 px-4 py-2 font-medium text-white hover:bg-rose-800">Save AI Settings</button>
        {notice && <p className="text-emerald-700 font-medium">{notice}</p>}
      </form>
    </AppShell>
  );
}
