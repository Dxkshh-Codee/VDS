import { FlaskConical, Info, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function DemoNotice({
  children,
  title = "Simulation note",
  variant = "info",
  className,
  icon,
}: {
  children: React.ReactNode;
  title?: string;
  variant?: "info" | "warning" | "simulation";
  className?: string;
  icon?: React.ReactNode;
}) {
  const styles = {
    info: "border-blue-200/80 bg-blue-50/60 text-blue-950 dark:border-blue-900/70 dark:bg-blue-950/25 dark:text-blue-100",
    warning:
      "border-amber-200/80 bg-amber-50/60 text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/25 dark:text-amber-100",
    simulation:
      "border-violet-200/80 bg-violet-50/60 text-violet-950 dark:border-violet-900/70 dark:bg-violet-950/25 dark:text-violet-100",
  };
  const iconStyles = {
    info: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
    warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    simulation:
      "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  };
  const DefaultIcon =
    variant === "warning" ? ShieldAlert : variant === "simulation" ? FlaskConical : Info;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border p-3.5 sm:p-4",
        styles[variant],
        className,
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5",
          iconStyles[variant],
        )}
      >
        {icon ?? <DefaultIcon />}
      </span>
      <div className="min-w-0 text-xs leading-5">
        <p className="mb-0.5 font-semibold">{title}</p>
        <div className="opacity-90">{children}</div>
      </div>
    </div>
  );
}
