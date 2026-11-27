"use client";

import { useEffect, useState } from "react";
import { Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function AnalysisLoader({
  title = "Analyzing locally",
  stages,
  className,
}: {
  title?: string;
  stages: string[];
  className?: string;
}) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (stages.length <= 1) return;
    const interval = window.setInterval(() => {
      setStage((current) => (current + 1) % stages.length);
    }, 700);
    return () => window.clearInterval(interval);
  }, [stages.length]);

  return (
    <div
      className={cn(
        "relative flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-card p-8 text-center",
        className,
      )}
      aria-live="polite"
      aria-busy="true"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(59,130,246,0.08),transparent_55%)]" />
      <div className="relative">
        <div className="absolute inset-0 -m-5 rounded-full border border-blue-500/10" />
        <div className="absolute inset-0 -m-10 rounded-full border border-blue-500/[0.06]" />
        <div className="grid size-16 place-items-center rounded-2xl border border-blue-200/60 bg-blue-50 text-blue-600 shadow-sm dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300">
          <Sparkles className="size-6" />
        </div>
        <div className="absolute inset-x-0 top-1/2 h-px overflow-hidden bg-blue-500/20">
          <span className="scan-line block h-px w-full bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
        </div>
      </div>
      <div className="relative mt-6">
        <p className="flex items-center justify-center gap-2 text-sm font-medium">
          <Loader2 className="size-3.5 animate-spin text-primary" />
          {title}
        </p>
        <p className="mt-2 min-h-5 text-xs text-muted-foreground">{stages[stage]}</p>
      </div>
      <div className="mt-5 flex gap-1.5" aria-hidden="true">
        {stages.map((item, index) => (
          <span
            key={item}
            className={cn(
              "h-1 rounded-full transition-all duration-500",
              index === stage ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/20",
            )}
          />
        ))}
      </div>
      <div className="mt-5 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        <ShieldCheck className="size-3" />
        Simulated · no external service
      </div>
    </div>
  );
}
