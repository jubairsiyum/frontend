"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Monitor, Smartphone } from "lucide-react";
import { DemoRenderer } from "@/components/DemoRenderer";
import { apiFetch } from "@/lib/api";

interface PublicDemoPayload {
  template_key: string;
  language: string;
  content: Record<string, unknown>;
  theme?: Record<string, string> | null;
  expires_at?: string | null;
}

function PublicDemoPreviewInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = String(params.slug);
  const token = searchParams.get("t") || "";

  const [demo, setDemo] = useState<PublicDemoPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex, nofollow");

    apiFetch<PublicDemoPayload>(
      `/public/demos/${encodeURIComponent(slug)}?t=${encodeURIComponent(token)}`,
      {},
      false
    )
      .then(setDemo)
      .catch((e) => setError(e.message || "Preview unavailable."));
  }, [slug, token]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <div className="max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-zinc-900">Preview Unavailable</h1>
          <p className="mt-2 text-sm text-zinc-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!demo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
        Loading private concept preview…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-100 py-6 px-4">
      <div className="mx-auto mb-4 flex max-w-5xl items-center justify-between">
        <span className="text-xs font-medium text-zinc-600">
          Private Concept Demo Preview · NoIndex · Expires{" "}
          {demo.expires_at ? new Date(demo.expires_at).toLocaleDateString("en-GB") : "N/A"}
        </span>
        <div className="flex rounded-md border border-zinc-300 bg-white p-0.5">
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
      </div>
      <div className="mx-auto max-w-5xl">
        <DemoRenderer
          templateKey={demo.template_key}
          content={demo.content}
          theme={demo.theme}
          device={device}
        />
      </div>
    </div>
  );
}

export default function PublicDemoPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
          Loading private concept preview…
        </div>
      }
    >
      <PublicDemoPreviewInner />
    </Suspense>
  );
}
