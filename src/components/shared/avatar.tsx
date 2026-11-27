import { cn, getInitials } from "@/lib/utils";

const palette = [
  "from-blue-500 to-cyan-500",
  "from-violet-500 to-fuchsia-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-sky-500 to-indigo-500",
];

function colorFromName(name: string) {
  const total = [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return palette[total % palette.length];
}

export function Avatar({
  name,
  className,
  size = "md",
  color,
}: {
  name: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  color?: string;
}) {
  const sizes = {
    sm: "size-8 text-[10px]",
    md: "size-10 text-xs",
    lg: "size-12 text-sm",
    xl: "size-16 text-lg",
  };

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-semibold text-white ring-2 ring-white/15",
        color ? "" : colorFromName(name),
        sizes[size],
        className,
      )}
      style={color ? { background: `linear-gradient(135deg, ${color}, ${color}bb)` } : undefined}
      aria-hidden="true"
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_50%)]" />
      <span className="relative">{getInitials(name)}</span>
    </span>
  );
}
