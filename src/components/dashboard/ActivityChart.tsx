import { format, parseISO } from 'date-fns';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DailyActivity } from '@/lib/dashboard/types';

interface ActivityChartProps {
  data: DailyActivity[];
  stepsGoal: number;
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-gray-900 px-3 py-2 shadow-xl">
      <p className="text-xs text-white/50 mb-1">{format(parseISO(label), 'EEE, MMM d')}</p>
      {payload.map((entry: any) => (
        <p key={entry.dataKey} className="text-xs font-semibold" style={{ color: entry.color }}>
          {entry.name}: {entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

export function ActivityChart({ data, stepsGoal }: ActivityChartProps) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/5 p-4 h-64">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-white/60">Activity — 7 days</h3>
        <span className="text-[10px] text-white/30">goal {stepsGoal.toLocaleString()} steps</span>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="stepsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="activeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => format(parseISO(v), 'EEE')}
            tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="steps"
            name="Steps"
            stroke="#60a5fa"
            fill="url(#stepsGradient)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="activeMinutes"
            name="Active min"
            stroke="#34d399"
            fill="url(#activeGradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
