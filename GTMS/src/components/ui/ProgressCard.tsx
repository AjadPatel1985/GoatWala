import { cn } from "@/utils/cn";

export interface ProgressCardProps {
  title: string;
  value: string;
  percent: number;
  icon: React.ReactNode;
  variant?: "card" | "inline";
  className?: string;
}

export function ProgressCard({
  title,
  value,
  percent,
  icon,
  variant = "card",
  className,
}: ProgressCardProps) {
  return (
    <div
      className={cn(
        "min-w-0",
        variant === "card" &&
          "rounded-[14px] border border-border bg-white p-2.5 sm:p-3 md:p-3 xl:p-3.5",
        className
      )}
    >
      <div className="flex items-start gap-2 mb-1">
        <div className="h-7 w-7 shrink-0 rounded-full bg-rectangle flex items-center justify-center text-secondary sm:h-8 sm:w-8">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <span className="block truncate text-xs text-text-secondary sm:text-[13px]">
            {title}
          </span>
          <p className="mt-0.5 text-base font-semibold text-primary sm:text-[18px]">
            {value}
          </p>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="min-w-0 flex-1 h-2 rounded-full overflow-hidden bg-border">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${title}: ${percent}%`}
          />
        </div>
        <span className="shrink-0 text-[12px] text-text-secondary">
          {percent}%
        </span>
      </div>
    </div>
  );
}
