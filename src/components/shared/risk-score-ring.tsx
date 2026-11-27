import { cn, riskTone } from "@/lib/utils";
import type { RiskLevel } from "@/types";

export function RiskScoreRing({
  score,
  level,
  size = 144,
  label,
  className,
}: {
  score: number;
  level: RiskLevel;
  size?: number;
  label?: string;
  className?: string;
}) {
  const tone = riskTone(level);
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(score, 100) / 100) * circumference;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${tone.label}: ${score} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone.stroke}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-tabular text-[34px] font-semibold leading-none tracking-[-0.05em]">
          {score}
        </span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {label ?? "risk score"}
        </span>
        <span
          className={cn(
            "mt-2 rounded-full px-2 py-0.5 text-[10px] font-semibold",
            tone.bg,
            tone.text,
          )}
        >
          {tone.label}
        </span>
      </div>
    </div>
  );
}
