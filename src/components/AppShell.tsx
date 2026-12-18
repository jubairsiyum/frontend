"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Ban,
  Bot,
  Building2,
  Compass,
  Globe,
  Kanban,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  Palette,
  Plug,
  Settings,
  X,
} from "lucide-react";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/discover", label: "Discover Businesses", icon: Compass },
  { href: "/prospects", label: "Prospects", icon: Building2 },
  { href: "/audits", label: "Website Audits", icon: Globe },
  { href: "/demos", label: "Demo Studio", icon: Palette },
  { href: "/outreach", label: "Outreach Drafts", icon: Mail },
  { href: "/pipeline", label: "CRM Pipeline", icon: Kanban },
  { href: "/suppression", label: "Suppression List", icon: Ban },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/settings/ai", label: "AI Settings", icon: Bot },
  { href: "/settings/integrations", label: "Integrations", icon: Plug },
  { href: "/activity", label: "Activity Logs", icon: Activity },
  { href: "/settings/system", label: "System Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    apiFetch<{ user: User }>("/auth/me")
      .then((res) => {
        setUser(res.user);
        setChecking(false);
      })
      .catch(() => {
        setStoredToken(null);
        router.replace("/login");
      });
  }, [router]);

  const handleLogout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setStoredToken(null);
    router.replace("/login");
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
        Loading ProspectPilot workspace…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-zinc-200 lg:bg-white">
        <div className="flex h-14 items-center gap-2 border-b border-zinc-200 px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-700 text-xs font-bold text-white">
            PP
          </div>
          <div>
            <p className="text-sm font-semibold leading-none tracking-tight">ProspectPilot</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">DE · UK Acquisition</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-rose-50 text-rose-800"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", active ? "text-rose-700" : "text-zinc-400")} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-zinc-200 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-900">{user?.name}</p>
              <p className="truncate text-[11px] text-zinc-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <div className="relative flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4">
              <span className="text-sm font-semibold">ProspectPilot</span>
              <button onClick={() => setMobileOpen(false)} className="p-1 text-zinc-500">
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium",
                      active ? "bg-rose-50 text-rose-800" : "text-zinc-600 hover:bg-zinc-100"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium text-zinc-500">
              Evidence-first prospecting · Human-approved outreach · © OpenStreetMap contributors
            </span>
          </div>
          <span className="hidden sm:inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
            Policy v2026.1
          </span>
        </header>
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
