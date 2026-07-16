import { FocusSession } from './types';

const TOGGL_BASE = 'https://api.track.toggl.com/api/v9';

function authHeader(token: string): HeadersInit {
  return { Authorization: `Basic ${btoa(`${token}:api_token`)}` };
}

export async function validateTogglToken(token: string): Promise<boolean> {
  const res = await fetch(`${TOGGL_BASE}/me`, { headers: authHeader(token) });
  return res.ok;
}

interface TogglTimeEntry {
  id: number;
  project_id: number | null;
  start: string;
  stop: string | null;
  duration: number;
  description: string;
}

interface TogglProject {
  id: number;
  name: string;
  color: string;
}

const FALLBACK_COLORS = ['#f59e0b', '#60a5fa', '#a78bfa', '#34d399', '#f472b6'];

export async function fetchTogglSessions(token: string, date: Date): Promise<FocusSession[]> {
  const dateStr = date.toISOString().slice(0, 10);
  const [entriesRes, projectsRes] = await Promise.all([
    fetch(`${TOGGL_BASE}/me/time_entries?start_date=${dateStr}&end_date=${dateStr}`, {
      headers: authHeader(token),
    }),
    fetch(`${TOGGL_BASE}/me/projects`, { headers: authHeader(token) }),
  ]);

  if (!entriesRes.ok) throw new Error('Failed to fetch Toggl time entries');

  const entries: TogglTimeEntry[] = await entriesRes.json();
  const projects: TogglProject[] = projectsRes.ok ? await projectsRes.json() : [];
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  return entries.map((entry, i) => {
    const project = entry.project_id ? projectMap.get(entry.project_id) : undefined;
    const startedAt = new Date(entry.start);
    const endedAt = entry.stop ? new Date(entry.stop) : null;
    const durationMinutes = entry.duration > 0
      ? Math.round(entry.duration / 60)
      : Math.max(1, Math.round((Date.now() - startedAt.getTime()) / 60000));

    return {
      id: String(entry.id),
      project: project?.name ?? entry.description ?? 'Untitled',
      color: project?.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length],
      startedAt: startedAt.toISOString(),
      endedAt: endedAt ? endedAt.toISOString() : null,
      durationMinutes,
    };
  });
}

export async function fetchTogglWeekSummary(
  token: string,
  weekDates: Date[]
): Promise<{ date: string; totalMinutes: number }[]> {
  const results = await Promise.all(
    weekDates.map(async (date) => {
      try {
        const sessions = await fetchTogglSessions(token, date);
        return {
          date: date.toISOString().slice(0, 10),
          totalMinutes: sessions.reduce((sum, s) => sum + s.durationMinutes, 0),
        };
      } catch {
        return { date: date.toISOString().slice(0, 10), totalMinutes: 0 };
      }
    })
  );
  return results;
}
