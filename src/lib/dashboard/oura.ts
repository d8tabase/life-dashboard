import { DailyActivity, SleepNight } from './types';

const OURA_BASE = 'https://api.ouraring.com/v2';

function authHeader(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

export async function validateOuraToken(token: string): Promise<boolean> {
  const res = await fetch(`${OURA_BASE}/usercollection/personal_info`, {
    headers: authHeader(token),
  });
  return res.ok;
}

export async function fetchOuraActivity(token: string, date: Date): Promise<Partial<DailyActivity>> {
  const dateStr = date.toISOString().slice(0, 10);
  const res = await fetch(
    `${OURA_BASE}/usercollection/daily_activity?start_date=${dateStr}&end_date=${dateStr}`,
    { headers: authHeader(token) }
  );
  if (!res.ok) throw new Error('Failed to fetch Oura activity');
  const data = await res.json();
  const day = data.data?.[0];
  if (!day) return {};

  return {
    date: dateStr,
    steps: day.steps ?? 0,
    calories: day.active_calories ?? 0,
  };
}

export async function fetchOuraSleep(token: string, date: Date): Promise<SleepNight> {
  const dateStr = date.toISOString().slice(0, 10);
  const res = await fetch(
    `${OURA_BASE}/usercollection/daily_sleep?start_date=${dateStr}&end_date=${dateStr}`,
    { headers: authHeader(token) }
  );
  if (!res.ok) throw new Error('Failed to fetch Oura sleep');
  const data = await res.json();
  const day = data.data?.[0];

  const sleepRes = await fetch(
    `${OURA_BASE}/usercollection/sleep?start_date=${dateStr}&end_date=${dateStr}`,
    { headers: authHeader(token) }
  );
  const sleepData = sleepRes.ok ? await sleepRes.json() : { data: [] };
  const period = sleepData.data?.[0];

  return {
    date: dateStr,
    durationMinutes: period?.total_sleep_duration ? Math.round(period.total_sleep_duration / 60) : 0,
    deepMinutes: period?.deep_sleep_duration ? Math.round(period.deep_sleep_duration / 60) : 0,
    score: day?.score ?? 0,
  };
}

export async function fetchOuraWeekSleep(token: string, weekDates: Date[]): Promise<SleepNight[]> {
  return Promise.all(weekDates.map((date) => fetchOuraSleep(token, date)));
}
