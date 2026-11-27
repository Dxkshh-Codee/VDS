import Link from "next/link";
import { Fingerprint } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  collapsed = false,
  className,
  href = "/dashboard",
}: {
  collapsed?: boolean;
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Digital Doppelgänger dashboard"
      className={cn(
        "group flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70",
        className,
      )}
    >
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 to-violet-500 shadow-[0_4px_16px_rgba(37,99,235,0.32)] ring-1 ring-white/20">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.35),transparent_45%)]" />
        <Fingerprint className="relative size-5 text-white" strokeWidth={2.2} />
      </span>
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold leading-5 tracking-[-0.02em] text-white">
            Digital Doppelgänger
          </span>
          <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Privacy, in your hands
          </span>
        </span>
      )}
    </Link>
  );
}
