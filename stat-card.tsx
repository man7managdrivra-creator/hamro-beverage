import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = "default",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  accent?: "default" | "gold" | "error" | "success";
}) {
  const accentClass = {
    default: "bg-forest/10 text-forest",
    gold: "bg-gold/15 text-gold-dark",
    error: "bg-error/10 text-error",
    success: "bg-success/10 text-success",
  }[accent];

  return (
    <div className="flex items-start justify-between rounded-lg border border-stone bg-white p-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-charcoal/50">{label}</p>
        <p className="mt-1.5 font-display text-xl font-bold text-charcoal">{value}</p>
        {trend && <p className="mt-1 text-xs text-charcoal/50">{trend}</p>}
      </div>
      <div className={cn("rounded-md p-2", accentClass)}>
        <Icon className="h-4.5 w-4.5" />
      </div>
    </div>
  );
}
