"use client";

import { Clock, MapPin, Phone, ShieldAlert } from "lucide-react";

interface DemoContent {
  concept_banner?: string;
  business_name?: string;
  city?: string;
  country_code?: string;
  category?: string;
  address?: string;
  phone?: string;
  opening_hours?: string;
  hero?: { headline?: string; subheadline?: string; cta_label?: string };
  about?: { title?: string; body?: string };
  menu_categories?: Array<{
    title: string;
    items: Array<{ name: string; price: string; description: string }>;
  }>;
  services?: Array<{ name: string; duration: string; price: string }>;
  team?: Array<{ name: string; role: string }>;
  kpis?: Array<{ label: string; value: string; note?: string }>;
  orders?: Array<{ id: string; customer: string; item: string; total: string; status: string }>;
  customers?: Array<{ name: string; visits: number; tag: string }>;
  reservation_note?: string;
  booking_note?: string;
  payment_notice?: string;
}

export function DemoRenderer({
  templateKey,
  content,
  theme,
  device = "desktop",
}: {
  templateKey: string;
  content: Record<string, unknown>;
  theme?: Record<string, string> | null;
  device?: "desktop" | "mobile";
}) {
  const data = content as DemoContent;
  const accent = theme?.accent || "#be123c";
  const primary = theme?.primary || "#18181b";
  const isDashboard = templateKey === "pos-dashboard" || templateKey === "crm-dashboard";
  const isBarber = templateKey.startsWith("barber-");
  const isClassic = templateKey === "restaurant-classic";
  const isMinimal = templateKey === "barber-minimal";

  return (
    <div
      className={
        device === "mobile"
          ? "mx-auto max-w-[390px] overflow-hidden rounded-2xl border-4 border-zinc-800 bg-white shadow-xl"
          : "w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
      }
    >
      {/* Mandatory visible Concept Demo / Sample Preview banner */}
      <div className="flex items-center gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
        <span>
          {data.concept_banner ||
            "CONCEPT DEMO / SAMPLE PREVIEW — Not an official website or live system. Unverified items are sample placeholders."}
        </span>
      </div>

      {isDashboard ? (
        <div className="bg-slate-50 p-5 text-slate-900">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-rose-700 uppercase">
                Sample Prototype · Fictional Data
              </p>
              <h1 className="text-xl font-bold">{data.hero?.headline || data.business_name}</h1>
              <p className="text-xs text-slate-600">{data.hero?.subheadline}</p>
            </div>
            <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200">
              {templateKey === "pos-dashboard" ? "POS Demo Mode" : "CRM Demo Mode"}
            </span>
          </div>

          <div className={device === "mobile" ? "grid grid-cols-2 gap-3" : "grid grid-cols-2 md:grid-cols-4 gap-3"}>
            {(data.kpis || []).map((kpi, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-white p-3.5">
                <p className="text-xs text-slate-500">{kpi.label}</p>
                <p className="mt-1 text-xl font-bold" style={{ color: primary }}>
                  {kpi.value}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-amber-700 uppercase">
                  {kpi.note || "Sample"}
                </p>
              </div>
            ))}
          </div>

          <div className={device === "mobile" ? "mt-4 space-y-4" : "mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4"}>
            <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-100 px-4 py-2.5 text-sm font-semibold">
                Sample Orders / Appointments (Fictional)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-4 py-2">Ref</th>
                      <th className="px-4 py-2">Customer</th>
                      <th className="px-4 py-2">Total</th>
                      <th className="px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.orders || []).map((o) => (
                      <tr key={o.id}>
                        <td className="px-4 py-2.5 font-mono text-[11px]">{o.id}</td>
                        <td className="px-4 py-2.5">{o.customer}</td>
                        <td className="px-4 py-2.5 font-medium">{o.total}</td>
                        <td className="px-4 py-2.5">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px]">
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold">Sample Customer List</h2>
              <div className="space-y-2.5">
                {(data.customers || []).map((c, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-xs">
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-[11px] text-slate-500">{c.tag}</p>
                    </div>
                    <span className="font-semibold text-slate-700">{c.visits} visits</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 rounded-md border border-dashed border-slate-300 bg-white px-3 py-2 text-xs text-slate-600">
            {data.payment_notice || "No live payment processing or real customer data is connected."}
          </p>
        </div>
      ) : (
        <div className={isClassic ? "bg-[#fffbf5] text-stone-900" : isMinimal ? "bg-white text-zinc-900" : "bg-white text-zinc-900"}>
          {/* Top bar */}
          <header className="flex items-center justify-between border-b border-zinc-200/80 px-5 py-3.5">
            <span className={isClassic ? "font-serif text-lg font-bold" : "text-base font-bold tracking-tight"}>
              {data.business_name}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
              {data.city}
            </span>
          </header>

          {/* Hero */}
          <section
            className={
              isMinimal
                ? "border-b border-zinc-200 bg-zinc-50 px-6 py-10"
                : "px-6 py-12 text-white"
            }
            style={isMinimal ? undefined : { backgroundColor: primary }}
          >
            <p
              className="text-[11px] font-semibold tracking-widest uppercase"
              style={{ color: isMinimal ? accent : "#fda4af" }}
            >
              Private Concept Preview · {data.category}
            </p>
            <h1 className={isClassic ? "mt-2 font-serif text-3xl font-bold" : "mt-2 text-3xl font-bold tracking-tight"}>
              {data.hero?.headline || data.business_name}
            </h1>
            <p className={isMinimal ? "mt-3 max-w-xl text-sm text-zinc-600" : "mt-3 max-w-xl text-sm text-zinc-200"}>
              {data.hero?.subheadline}
            </p>
            <button
              type="button"
              disabled
              className="mt-5 inline-flex cursor-not-allowed items-center rounded-md px-4 py-2 text-xs font-semibold text-white opacity-90"
              style={{ backgroundColor: accent }}
              title="Interactive form disabled in concept demo"
            >
              {data.hero?.cta_label || "Request (Demo Only)"}
            </button>
          </section>

          {/* About */}
          {data.about && (
            <section className="border-b border-zinc-200/70 px-6 py-6">
              <h2 className={isClassic ? "font-serif text-lg font-bold" : "text-base font-semibold"}>
                {data.about.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{data.about.body}</p>
            </section>
          )}

          {/* Barber services OR Restaurant menu */}
          {isBarber ? (
            <section className="px-6 py-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold">Services & Indicative Pricing</h2>
                <span className="text-[11px] font-medium text-amber-700">Sample items</span>
              </div>
              <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200">
                {(data.services || []).map((svc, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-3 text-sm">
                    <div>
                      <p className="font-medium">{svc.name}</p>
                      <p className="text-xs text-zinc-500">{svc.duration}</p>
                    </div>
                    <span className="font-semibold" style={{ color: accent }}>
                      {svc.price}
                    </span>
                  </div>
                ))}
              </div>
              {(data.team || []).length > 0 && (
                <div className="mt-6">
                  <h3 className="mb-2.5 text-sm font-semibold">Team (Placeholders)</h3>
                  <div className={device === "mobile" ? "space-y-2" : "grid grid-cols-2 gap-3"}>
                    {data.team?.map((m, i) => (
                      <div key={i} className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-zinc-500">{m.role}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ) : (
            <section className="px-6 py-6 space-y-5">
              {(data.menu_categories || []).map((cat, idx) => (
                <div key={idx}>
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className={isClassic ? "font-serif text-lg font-bold" : "text-base font-semibold"}>
                      {cat.title}
                    </h2>
                    <span className="text-[11px] font-medium text-amber-700">Sample content</span>
                  </div>
                  <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
                    {cat.items.map((item, i) => (
                      <div key={i} className="flex items-start justify-between gap-4 px-4 py-3">
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-zinc-500">{item.description}</p>
                        </div>
                        <span className="text-sm font-semibold whitespace-nowrap" style={{ color: accent }}>
                          {item.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Opening hours & Location */}
          <footer className="border-t border-zinc-200 bg-zinc-50 px-6 py-5 text-xs text-zinc-700 space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-zinc-500" />
              <span>{data.address || data.city}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              <span>{data.opening_hours}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-zinc-500" />
              <span>{data.phone}</span>
            </div>
            <p className="pt-2 text-[11px] text-amber-800">
              {data.booking_note || data.reservation_note || "Demo only: forms are disabled and collect no real data."}
            </p>
          </footer>
        </div>
      )}
    </div>
  );
}
