import { useQuery, useQueryClient } from '@tanstack/react-query';
import { subDays } from 'date-fns';
import { DashboardData } from '@/lib/dashboard/types';
import { generateMockData } from '@/lib/dashboard/mockData';
import { getTokens, setTokens } from '@/lib/dashboard/storage';
import { fetchTogglSessions, fetchTogglWeekSummary } from '@/lib/dashboard/toggl';
import {
  fetchFitbitActivity,
  fetchFitbitSleep,
  fetchFitbitWeekActivity,
  refreshFitbitToken,
  FitbitAuthError,
} from '@/lib/dashboard/fitbit';
import { fetchOuraSleep, fetchOuraWeekSleep } from '@/lib/dashboard/oura';

async function loadDashboard(): Promise<DashboardData> {
  const data = generateMockData();
  const tokens = getTokens();
  const now = new Date();
  const weekDates = Array.from({ length: 7 }, (_, i) => subDays(now, 6 - i));

  let anyLive = false;

  if (tokens.togglApiToken) {
    try {
      const [todaySessions, weekSummary] = await Promise.all([
        fetchTogglSessions(tokens.togglApiToken, now),
        fetchTogglWeekSummary(tokens.togglApiToken, weekDates),
      ]);
      data.today.focus = {
        totalMinutes: todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0),
        sessions: todaySessions,
      };
      data.week.focus = weekSummary;
      data.integrations.toggl = true;
      anyLive = true;
    } catch (err) {
      console.warn('Toggl fetch failed, using demo data', err);
    }
  }

  if (tokens.fitbitAccessToken) {
    const fetchAll = (accessToken: string) =>
      Promise.all([
        fetchFitbitActivity(accessToken, now),
        fetchFitbitSleep(accessToken, now),
        fetchFitbitWeekActivity(accessToken, weekDates),
      ]);

    try {
      let results;
      try {
        results = await fetchAll(tokens.fitbitAccessToken);
      } catch (err) {
        // Fitbit access tokens expire after 8h; refresh once and retry
        if (!(err instanceof FitbitAuthError) || !tokens.fitbitRefreshToken || !tokens.fitbitClientId) {
          throw err;
        }
        const refreshed = await refreshFitbitToken(tokens.fitbitClientId, tokens.fitbitRefreshToken);
        setTokens({
          fitbitAccessToken: refreshed.access_token,
          fitbitRefreshToken: refreshed.refresh_token,
        });
        results = await fetchAll(refreshed.access_token);
      }
      const [activity, sleep, weekActivity] = results;
      data.today.activity = activity;
      data.today.sleep = sleep;
      data.week.activity = weekActivity;
      data.integrations.fitbit = true;
      anyLive = true;
    } catch (err) {
      console.warn('Fitbit fetch failed, using demo data', err);
    }
  }

  if (tokens.ouraAccessToken) {
    try {
      const [sleep, weekSleep] = await Promise.all([
        fetchOuraSleep(tokens.ouraAccessToken, now),
        fetchOuraWeekSleep(tokens.ouraAccessToken, weekDates),
      ]);
      data.today.sleep = sleep;
      data.week.sleep = weekSleep;
      data.integrations.oura = true;
      anyLive = true;
    } catch (err) {
      console.warn('Oura fetch failed, using demo data', err);
    }
  }

  data.dataSource = anyLive ? 'live' : 'demo';
  data.lastUpdated = now;
  return data;
}

export function useDashboardData() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: loadDashboard,
    refetchInterval: 5 * 60 * 1000,
    staleTime: 2 * 60 * 1000,
  });
}

export function useRefreshDashboard() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['dashboard'] });
}
