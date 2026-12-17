import { cn } from "@/lib/utils";

export default function ProgressBar({ current, total, label }) {
  const percent = Math.round((current / total) * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className={cn("h-full rounded-full bg-brand-600 transition-[width] duration-300")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
