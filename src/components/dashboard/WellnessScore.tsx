import { BarChart, Bar, ResponsiveContainer } from 'recharts';
import { DashboardData } from '@/lib/dashboard/types';
import { MetricRing } from './MetricRing';

interface WellnessScoreProps {
  data: DashboardData;
}

function scoreBand(score: number): { label: string; color: string } {
  if (score >= 85) return { label: 'Excellent', color: '#34d399' };
  if (score >= 70) return { label: 'Good', color: '#60a5fa' };
  if (score >= 50) return { label: 'Fair', color: '#fbbf24' };
  return { label: 'Needs attention', color: '#f87171' };
}

export function WellnessScore({ data }: WellnessScoreProps) {
  const activityPercent = Math.min(100, (data.today.activity.steps / data.goals.steps) * 100);
  const sleepPercent = Math.min(100, (data.today.sleep.durationMinutes / data.goals.sleepMinutes) * 100);
  const focusPercent = Math.min(100, (data.today.focus.totalMinutes / data.goals.focusMinutes) * 100);

  const composite = Math.round(activityPercent * 0.35 + sleepPercent * 0.35 + focusPercent * 0.3);
  const band = scoreBand(composite);

  const sparklineData = data.week.activity.map((a, i) => {
    const sleepPct = Math.min(100, (data.week.sleep[i].durationMinutes / data.goals.sleepMinutes) * 100);
    const focusPct = Math.min(100, (data.week.focus[i].totalMinutes / data.goals.focusMinutes) * 100);
    const activityPct = Math.min(100, (a.steps / data.goals.steps) * 100);
    return {
      date: a.date,
      score: Math.round(activityPct * 0.35 + sleepPct * 0.35 + focusPct * 0.3),
    };
  });

  const dimensions = [
    { label: 'Activity', percent: activityPercent, color: '#60a5fa' },
    { label: 'Sleep', percent: sleepPercent, color: '#a78bfa' },
    { label: 'Focus', percent: focusPercent, color: '#f59e0b' },
  ];

  return (
    <div className="rounded-2xl border border-white/8 bg-white/5 p-4 h-72 flex flex-col">
      <h3 className="text-sm font-medium text-white/60 mb-2">Wellness score</h3>

      <div className="flex items-center gap-4">
        <MetricRing percent={composite} size={96} strokeWidth={9} color={band.color}>
          <div className="flex flex-col items-center">
            <span className="text-xl font-bold text-white leading-none">{composite}</span>
          </div>
        </MetricRing>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold" style={{ color: band.color }}>
            {band.label}
          </p>
          <div className="mt-2 space-y-1.5">
            {dimensions.map((dim) => (
              <div key={dim.label} className="flex items-center gap-2">
                <span className="text-[10px] text-white/35 w-12 flex-shrink-0">{dim.label}</span>
                <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${dim.percent}%`, backgroundColor: dim.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 mt-3">
        <p className="text-[10px] text-white/25 mb-1">7-day trend</p>
        <ResponsiveContainer width="100%" height="80%">
          <BarChart data={sparklineData}>
            <Bar dataKey="score" radius={[3, 3, 0, 0]} fill={band.color} fillOpacity={0.5} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
