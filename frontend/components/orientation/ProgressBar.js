export default function ProgressBar({ current, total, label }) {
  const percent = Math.round((current / total) * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-semibold text-muted">
        <span>{label}</span>
        <span className="text-gold-700">{percent}%</span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className="h-full rounded-full bg-gold-500 transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
