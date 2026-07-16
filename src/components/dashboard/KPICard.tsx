import { LucideIcon, TrendingDown, TrendingUp } from 'lucide-react';
import { MetricRing } from './MetricRing';

interface KPICardProps {
  title: string;
  value: string;
  unit: string;
  goalPercent: number;
  trendPercent: number;
  color: string;
  ringColor: string;
  icon: LucideIcon;
  detail: string;
}

export function KPICard({
  title,
  value,
  unit,
  goalPercent,
  trendPercent,
  color,
  ringColor,
  icon: Icon,
  detail,
}: KPICardProps) {
  const trendUp = trendPercent >= 0;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${color}22` }}
          >
            <Icon className="w-3.5 h-3.5" style={{ color }} />
          </div>
          <span className="text-sm font-medium text-white/60">{title}</span>
        </div>
        {trendPercent !== 0 && (
          <div
            className={`flex items-center gap-0.5 text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
              trendUp ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'
            }`}
          >
            {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trendPercent)}%
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-4">
        <MetricRing percent={goalPercent} size={80} color={ringColor}>
          <span className="text-xs font-bold text-white">{Math.round(goalPercent)}%</span>
        </MetricRing>
        <div className="min-w-0">
          <p className="text-2xl font-bold text-white leading-none">
            {value}
            {unit && <span className="text-sm text-white/40 ml-1">{unit}</span>}
          </p>
          <p className="text-xs text-white/35 mt-1.5 truncate">{detail}</p>
        </div>
      </div>
    </div>
  );
}
