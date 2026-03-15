export function BarRow({
  label,
  value,
  pct,
  maxPct,
  color,
}: {
  label: string;
  value: string;
  pct: number;
  maxPct: number;
  color: string;
}) {
  const barWidth = maxPct > 0 ? (pct / maxPct) * 100 : 0;
  return (
    <div className="group">
      <div className="flex items-center justify-between text-sm">
        <span className="truncate text-gray-700">{label}</span>
        <div className="ml-2 flex shrink-0 gap-3 text-gray-500">
          <span className="text-xs">{pct}%</span>
          <span className="font-medium text-gray-700">{value}</span>
        </div>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
    </div>
  );
}
