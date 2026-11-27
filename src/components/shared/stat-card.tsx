import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  detail,
  icon,
  trend,
  trendDirection = "up",
  accent = "blue",
  className,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: ReactNode;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
  accent?: "blue" | "violet" | "emerald" | "amber";
  className?: string;
}) {
  const accentStyles = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
    violet: "bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
  };

  return (
    <Card className={cn("group overflow-hidden p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 font-tabular text-[30px] font-semibold leading-none tracking-[-0.04em]">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "grid size-10 place-items-center rounded-xl transition-transform duration-200 group-hover:-translate-y-0.5 [&_svg]:size-[18px]",
            accentStyles[accent],
          )}
        >
          {icon}
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-[11px] leading-4 text-muted-foreground">{detail}</p>
        {trend && (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium",
              trendDirection === "up"
                ? "text-emerald-600 dark:text-emerald-400"
                : trendDirection === "down"
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-muted-foreground",
            )}
          >
            {trendDirection === "up" && <ArrowUpRight className="size-3" />}
            {trendDirection === "down" && <ArrowDownRight className="size-3" />}
            {trend}
          </span>
        )}
      </div>
    </Card>
  );
}
