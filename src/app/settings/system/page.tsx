"use client";

import { FormEvent, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

export default function SystemSettingsPage() {
  const [senderName, setSenderName] = useState("Alex Morgan");
  const [senderBusiness, setSenderBusiness] = useState("Morgan Digital Studio");
  const [senderContact, setSenderContact] = useState("hello@example.com");
  const [dailySendLimit, setDailySendLimit] = useState(10);
  const [demoExpiryDays, setDemoExpiryDays] = useState(14);
  const [notice, setNotice] = useState<string | null>(null);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    await apiFetch("/settings/system", {
      method: "POST",
      body: JSON.stringify({
        items: [
          { key: "sender_identity", value: { name: senderName, business: senderBusiness, contact: senderContact }, group: "sender" },
          { key: "automation", value: { auto_send_enabled: false, max_followups: 0, daily_send_limit: dailySendLimit, default_demo_expiry_days: demoExpiryDays }, group: "automation" },
        ],
      }),
    });
    setNotice("System settings saved.");
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">System Settings</h1>
        <p className="text-xs text-zinc-500">
          Sender identity, demo expiry defaults, and safety limits. Automatic sending and follow-ups remain strictly off by default.
        </p>
      </div>
      <form onSubmit={save} className="max-w-xl rounded-lg border border-zinc-200 bg-white p-5 space-y-4 text-xs">
        <div>
          <label className="block font-medium text-zinc-700">Sender Name</label>
          <input value={senderName} onChange={(e) => setSenderName(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </div>
        <div>
          <label className="block font-medium text-zinc-700">Sender Business Name</label>
          <input value={senderBusiness} onChange={(e) => setSenderBusiness(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </div>
        <div>
          <label className="block font-medium text-zinc-700">Sender Contact Details</label>
          <input value={senderContact} onChange={(e) => setSenderContact(e.target.value)} className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-zinc-700">Daily Sending Limit</label>
            <input type="number" min={0} max={100} value={dailySendLimit} onChange={(e) => setDailySendLimit(Number(e.target.value))} className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
          </div>
          <div>
            <label className="block font-medium text-zinc-700">Default Demo Expiry (days)</label>
            <input type="number" min={1} max={90} value={demoExpiryDays} onChange={(e) => setDemoExpiryDays(Number(e.target.value))} className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
          </div>
        </div>
        <button className="rounded-md bg-rose-700 px-4 py-2 font-medium text-white hover:bg-rose-800">Save System Settings</button>
        {notice && <p className="text-emerald-700 font-medium">{notice}</p>}
      </form>
    </AppShell>
  );
}
