import { Badge } from "@/components/ui/badge";
import { riskTone } from "@/lib/utils";
import type { RiskLevel } from "@/types";

export function RiskBadge({
  level,
  className,
}: {
  level: RiskLevel;
  className?: string;
}) {
  const tone = riskTone(level);
  return (
    <Badge variant={tone.badge} className={className}>
      <span className="size-1.5 rounded-full bg-current" />
      {tone.label}
    </Badge>
  );
}
