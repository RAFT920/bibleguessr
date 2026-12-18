import type { RoundStatProps } from "@/types/components/game";

export default function RoundStat({ label, value, delta, className = "", children, ...attributes }: RoundStatProps) {
  const showDelta = delta !== undefined;

  return (
    <span
      {...attributes}
      className={`relative inline-flex w-26 shrink-0 flex-col items-center justify-center rounded-full bg-page compact:w-22 wide-screen:w-30 ultra-wide:w-33 ${showDelta ? "py-1" : "h-7 compact:h-6 wide-screen:h-8 ultra-wide:h-9"} ${className}`}
    >
      <span className="inline-flex items-center gap-1">
        <span>{label}</span>
        <strong className="text-ink tabular-nums">{value}</strong>
      </span>
      {showDelta && <span className="text-xs font-semibold text-brand tabular-nums">{delta}</span>}
      {children}
    </span>
  );
}
