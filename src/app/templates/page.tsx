"use client";

import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";

const TEMPLATES = [
  { key: "restaurant-modern", name: "Restaurant Modern", niche: "Restaurants & Cafes", type: "Website", desc: "Clean mobile-first menu, opening hours, and demo reservation CTA." },
  { key: "restaurant-classic", name: "Restaurant Classic", niche: "Restaurants & Cafes", type: "Website", desc: "Warm editorial serif layout for traditional pubs, bistros, and dining rooms." },
  { key: "barber-premium", name: "Barber Premium", niche: "Barbershops & Salons", type: "Website", desc: "Bold high-contrast showcase with services, indicative pricing, and placeholder team." },
  { key: "barber-minimal", name: "Barber Minimal", niche: "Barbershops & Salons", type: "Website", desc: "Minimalist studio layout focused on clarity and appointment enquiries." },
  { key: "pos-dashboard", name: "POS Dashboard", niche: "All Niches", type: "Dashboard", desc: "Sample point-of-sale interface with fictional metrics and zero live payments." },
  { key: "crm-dashboard", name: "CRM Dashboard", niche: "All Niches", type: "Dashboard", desc: "Sample loyalty & customer retention dashboard clearly marked as fictional data." },
];

export default function TemplatesPage() {
  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Templates</h1>
        <p className="text-xs text-zinc-500">
          Trusted reusable React templates consuming validated JSON only. No AI-generated code is ever executed.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATES.map((t) => (
          <div key={t.key} className="rounded-lg border border-zinc-200 bg-white p-5 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{t.name}</h2>
              <Badge variant="neutral">{t.type}</Badge>
            </div>
            <p className="font-mono text-[11px] text-rose-700">{t.key}</p>
            <p className="text-xs text-zinc-600">{t.desc}</p>
            <p className="pt-1 text-[11px] text-zinc-400">Best for: {t.niche}</p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
