import { format, parseISO } from 'date-fns';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { SleepNight } from '@/lib/dashboard/types';

interface SleepChartProps {
  data: SleepNight[];
  goalMinutes: number;
}

const QUALITY_BANDS = [
  { min: 85, color: '#c4b5fd', label: 'Excellent' },
  { min: 70, color: '#a78bfa', label: 'Good' },
  { min: 55, color: '#8b5cf6', label: 'Fair' },
  { min: 0, color: '#6d28d9', label: 'Poor' },
];

function colorForScore(score: number): string {
  return QUALITY_BANDS.find((band) => score >= band.min)?.color ?? QUALITY_BANDS[3].color;
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const entry = payload[0].payload as SleepNight;
  const h = Math.floor(entry.durationMinutes / 60);
  const m = entry.durationMinutes % 60;
  return (
    <div className="rounded-lg border border-white/10 bg-gray-900 px-3 py-2 shadow-xl">
      <p className="text-xs text-white/50 mb-1">{format(parseISO(label), 'EEE, MMM d')}</p>
      <p className="text-xs font-semibold text-purple-300">
        {h}h {m}m · score {entry.score}
      </p>
    </div>
  );
}

export function SleepChart({ data, goalMinutes }: SleepChartProps) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/5 p-4 h-64">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-white/60">Sleep — 7 days</h3>
        <span className="text-[10px] text-white/30">goal {Math.round(goalMinutes / 60)}h</span>
      </div>
      <ResponsiveContainer width="100%" height="70%">
        <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => format(parseISO(v), 'EEE')}
            tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="durationMinutes" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.date} fill={colorForScore(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center gap-3 mt-1">
        {QUALITY_BANDS.map((band) => (
          <div key={band.label} className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: band.color }} />
            <span className="text-[10px] text-white/30">{band.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
