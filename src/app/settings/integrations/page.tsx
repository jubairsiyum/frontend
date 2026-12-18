"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";

interface SafeIntegration {
  provider: string;
  enabled: boolean;
  has_credentials: boolean;
  config: Record<string, unknown>;
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<SafeIntegration[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    apiFetch<{ integrations: SafeIntegration[] }>("/settings")
      .then((res) => setIntegrations(res.integrations))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (item: SafeIntegration) => {
    await apiFetch(`/settings/integrations/${item.provider}`, {
      method: "PUT",
      body: JSON.stringify({ enabled: !item.enabled, config: item.config }),
    });
    setNotice(`Integration '${item.provider}' ${!item.enabled ? "enabled" : "disabled"}.`);
    load();
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Integrations</h1>
        <p className="text-xs text-zinc-500">
          All provider credentials are encrypted server-side and never exposed to browser code. Email & WhatsApp remain disabled until compliance rules are satisfied.
        </p>
      </div>
      {notice && <div className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800">{notice}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => (
          <div key={item.provider} className="rounded-lg border border-zinc-200 bg-white p-5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase">{item.provider}</h2>
              <Badge variant={item.enabled ? "success" : "neutral"}>{item.enabled ? "Enabled" : "Disabled"}</Badge>
            </div>
            <p className="text-zinc-500">
              Credentials stored: {item.has_credentials ? "Yes (encrypted)" : "None"}
            </p>
            <button
              onClick={() => toggle(item)}
              className="mt-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 font-medium hover:bg-zinc-50"
            >
              {item.enabled ? "Disable" : "Enable"}
            </button>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
