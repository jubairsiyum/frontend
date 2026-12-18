import { cn, formatLabel } from "@/lib/utils";

type Variant = "neutral" | "success" | "warning" | "danger" | "info" | "crimson";

const styles: Record<Variant, string> = {
  neutral: "bg-zinc-100 text-zinc-700 border-zinc-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
  crimson: "bg-rose-50 text-rose-800 border-rose-300",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status?: string | null }) {
  if (!status) return <Badge>Unknown</Badge>;
  const map: Record<string, Variant> = {
    eligible: "success",
    approved: "success",
    won: "success",
    completed: "success",
    website_found: "success",
    qualified: "info",
    researched: "info",
    demo_generated: "info",
    sent: "success",
    interested: "success",
    replied: "info",
    meeting_requested: "info",
    needs_human_review: "warning",
    website_requires_manual_review: "warning",
    no_website_found_in_sources: "warning",
    website_redirects_to_social: "warning",
    website_unreachable: "warning",
    draft: "neutral",
    pending: "neutral",
    blocked: "danger",
    compliance_blocked: "danger",
    do_not_contact: "danger",
    lost: "danger",
    failed: "danger",
    send_failed: "danger",
    expired: "neutral",
    disabled: "neutral",
  };
  return <Badge variant={map[status] || "neutral"}>{formatLabel(status)}</Badge>;
}

export function ConfidenceBadge({ confidence }: { confidence?: string | null }) {
  const variant: Variant =
    confidence === "high" ? "success" : confidence === "medium" ? "warning" : "neutral";
  return <Badge variant={variant}>{formatLabel(confidence || "low")} confidence</Badge>;
}
