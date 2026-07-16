import { useEffect } from 'react';
import { format } from 'date-fns';
import {
  Footprints,
  Moon,
  Brain,
  RefreshCw,
  Flame,
  Timer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardData, useRefreshDashboard } from '@/hooks/useDashboardData';
import { KPICard } from '@/components/dashboard/KPICard';
import { ActivityChart } from '@/components/dashboard/ActivityChart';
import { SleepChart } from '@/components/dashboard/SleepChart';
import { FocusTimeline } from '@/components/dashboard/FocusTimeline';
import { WellnessScore } from '@/components/dashboard/WellnessScore';
import { IntegrationsDrawer } from '@/components/dashboard/IntegrationsDrawer';
import { setTokens, getTokens } from '@/lib/dashboard/storage';
import { exchangeFitbitCode } from '@/lib/dashboard/fitbit';
import { toast } from 'sonner';

function formatSteps(steps: number): string {
  return steps >= 1000 ? `${(steps / 1000).toFixed(1)}k` : String(steps);
}

function formatHours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function computeTrend<T>(todayVal: number, weekData: T[], key: keyof T): number {
  if (weekData.length < 2) return 0;
  const yesterday = weekData[weekData.length - 2];
  const yVal = yesterday[key] as number;
  if (!yVal) return 0;
  return Math.round(((todayVal - yVal) / yVal) * 100);
}

export default function Dashboard() {
  const { data, isLoading, isFetching } = useDashboardData();
  const refresh = useRefreshDashboard();

  // Handle Fitbit OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const storedState = sessionStorage.getItem('fitbit_state');
    const clientId = sessionStorage.getItem('fitbit_client_id') || getTokens().fitbitClientId;

    if (code && state === storedState && clientId) {
      // Clear URL params without reload
      window.history.replaceState({}, document.title, window.location.pathname);

      exchangeFitbitCode(code, clientId)
        .then(({ access_token, refresh_token }) => {
          setTokens({ fitbitAccessToken: access_token, fitbitRefreshToken: refresh_token });
          refresh();
          toast.success('Fitbit connected! Loading your data…');
        })
        .catch((err) => {
          toast.error(`Fitbit auth failed: ${err.message}`);
        });
    }
  }, []);

  const now = new Date();

  return (
    <div className="dark min-h-screen bg-gray-950 text-white">
      {/* Background gradient */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99,102,241,0.12) 0%, transparent 60%)',
        }}
      />

      <div className="relative max-w-5xl mx-auto px-4 pt-6 pb-32 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-white">Life Dashboard</h1>
              {data && (
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    data.dataSource === 'live'
                      ? 'bg-emerald-400/15 text-emerald-400'
                      : 'bg-white/8 text-white/40'
                  }`}
                >
                  {data.dataSource === 'live' ? '● LIVE' : '◎ DEMO'}
                </span>
              )}
            </div>
            <p className="text-sm text-white/40 mt-0.5">{format(now, 'EEEE, MMMM d, yyyy')}</p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={refresh}
              disabled={isFetching}
              className="h-8 w-8 p-0 text-white/40 hover:text-white hover:bg-white/8"
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            </Button>
            {data && (
              <IntegrationsDrawer
                integrationStatus={data.integrations}
                onSaved={refresh}
              />
            )}
          </div>
        </div>

        {/* KPI Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-36 rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : data ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <KPICard
              title="Steps"
              value={formatSteps(data.today.activity.steps)}
              unit=""
              goalPercent={(data.today.activity.steps / data.goals.steps) * 100}
              trendPercent={computeTrend(
                data.today.activity.steps,
                data.week.activity,
                'steps'
              )}
              color="#60a5fa"
              ringColor="#3b82f6"
              icon={Footprints}
              detail={`${data.today.activity.activeMinutes} active min · ${data.today.activity.distance} km`}
            />
            <KPICard
              title="Sleep"
              value={formatHours(data.today.sleep.durationMinutes)}
              unit=""
              goalPercent={(data.today.sleep.durationMinutes / data.goals.sleepMinutes) * 100}
              trendPercent={computeTrend(
                data.today.sleep.durationMinutes,
                data.week.sleep,
                'durationMinutes'
              )}
              color="#a78bfa"
              ringColor="#8b5cf6"
              icon={Moon}
              detail={`Score ${data.today.sleep.score} · ${Math.floor(data.today.sleep.deepMinutes / 60)}h ${data.today.sleep.deepMinutes % 60}m deep`}
            />
            <KPICard
              title="Focus"
              value={formatHours(data.today.focus.totalMinutes)}
              unit=""
              goalPercent={(data.today.focus.totalMinutes / data.goals.focusMinutes) * 100}
              trendPercent={computeTrend(
                data.today.focus.totalMinutes,
                data.week.focus,
                'totalMinutes'
              )}
              color="#f59e0b"
              ringColor="#d97706"
              icon={Brain}
              detail={`${data.today.focus.sessions.length} sessions · goal ${formatHours(data.goals.focusMinutes)}`}
            />
          </div>
        ) : null}

        {/* Charts row */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Skeleton className="md:col-span-2 h-64 rounded-2xl bg-white/5" />
            <Skeleton className="h-64 rounded-2xl bg-white/5" />
          </div>
        ) : data ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <ActivityChart data={data.week.activity} stepsGoal={data.goals.steps} />
            </div>
            <SleepChart data={data.week.sleep} goalMinutes={data.goals.sleepMinutes} />
          </div>
        ) : null}

        {/* Bottom panels */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Skeleton className="h-72 rounded-2xl bg-white/5" />
            <Skeleton className="h-72 rounded-2xl bg-white/5" />
          </div>
        ) : data ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FocusTimeline
              sessions={data.today.focus.sessions}
              totalMinutes={data.today.focus.totalMinutes}
              goalMinutes={data.goals.focusMinutes}
            />
            <WellnessScore data={data} />
          </div>
        ) : null}

        {/* Integration status footer */}
        {data && (
          <div className="rounded-2xl border border-white/6 bg-white/3 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-white/30">Data sources:</span>
              <IntegrationChip
                name="Fitbit"
                icon="🏃"
                connected={data.integrations.fitbit}
              />
              <IntegrationChip
                name="Oura Ring"
                icon="💍"
                connected={data.integrations.oura}
              />
              <IntegrationChip
                name="Toggl"
                icon="⏱️"
                connected={data.integrations.toggl}
              />
              <span className="text-[10px] text-white/20 ml-auto">
                Updated {format(data.lastUpdated, 'HH:mm')}
              </span>
            </div>
          </div>
        )}

        {/* Calorie + Active minutes secondary row */}
        {data && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-orange-400/15 flex items-center justify-center">
                <Flame className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-white/40">Calories</p>
                <p className="text-lg font-bold text-white">
                  {data.today.activity.calories.toLocaleString()}
                  <span className="text-xs text-white/35 ml-1">kcal</span>
                </p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-white/30">goal {data.goals.calories.toLocaleString()}</p>
                <div className="w-16 h-1.5 rounded-full bg-white/8 mt-1 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-orange-400"
                    style={{
                      width: `${Math.min(100, (data.today.activity.calories / data.goals.calories) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-400/15 flex items-center justify-center">
                <Timer className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-white/40">Active time</p>
                <p className="text-lg font-bold text-white">
                  {data.today.activity.activeMinutes}
                  <span className="text-xs text-white/35 ml-1">min</span>
                </p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-white/30">goal {data.goals.activeMinutes} min</p>
                <div className="w-16 h-1.5 rounded-full bg-white/8 mt-1 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{
                      width: `${Math.min(100, (data.today.activity.activeMinutes / data.goals.activeMinutes) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function IntegrationChip({
  name,
  icon,
  connected,
}: {
  name: string;
  icon: string;
  connected: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium ${
        connected
          ? 'bg-emerald-400/12 text-emerald-400'
          : 'bg-white/5 text-white/25'
      }`}
    >
      <span className="text-[10px]">{icon}</span>
      {name}
      {connected ? ' ✓' : ''}
    </span>
  );
}
