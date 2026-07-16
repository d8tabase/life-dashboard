import { format, subDays } from 'date-fns';
import { DailyActivity, DashboardData, FocusSession, SleepNight } from './types';
import { getGoals } from './storage';

const PROJECTS: { name: string; color: string }[] = [
  { name: 'Deep Work', color: '#f59e0b' },
  { name: 'Meetings', color: '#60a5fa' },
  { name: 'Writing', color: '#a78bfa' },
  { name: 'Code Review', color: '#34d399' },
];

// Simple deterministic PRNG seeded from a string so the same date always
// produces the same numbers within a session, but values still vary day to day.
function seededRandom(seed: string): () => number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return () => {
    h = (Math.imul(h, 1103515245) + 12345) | 0;
    return ((h >>> 0) % 10000) / 10000;
  };
}

function dayProgress(date: Date, now: Date): number {
  const isToday = format(date, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
  if (!isToday) return 1;
  const minutesElapsed = now.getHours() * 60 + now.getMinutes();
  return Math.min(1, minutesElapsed / (24 * 60));
}

function workDayProgress(date: Date, now: Date): number {
  const isToday = format(date, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
  if (!isToday) return 1;
  const hour = now.getHours() + now.getMinutes() / 60;
  const workStart = 9;
  const workEnd = 18;
  if (hour <= workStart) return 0;
  return Math.min(1, (hour - workStart) / (workEnd - workStart));
}

function buildActivity(date: Date, now: Date): DailyActivity {
  const key = format(date, 'yyyy-MM-dd');
  const rand = seededRandom(key + 'activity');
  const progress = dayProgress(date, now);

  const baseSteps = 6000 + Math.floor(rand() * 6000);
  const baseActive = 35 + Math.floor(rand() * 45);
  const baseCalories = 1700 + Math.floor(rand() * 700);
  const baseDistance = 4 + rand() * 4;

  return {
    date: key,
    steps: Math.round(baseSteps * progress),
    activeMinutes: Math.round(baseActive * progress),
    calories: Math.round((1200 + baseCalories * progress)),
    distance: Math.round(baseDistance * progress * 10) / 10,
  };
}

function buildSleep(date: Date): SleepNight {
  const key = format(date, 'yyyy-MM-dd');
  const rand = seededRandom(key + 'sleep');
  const duration = 360 + Math.floor(rand() * 150);
  const deep = Math.round(duration * (0.15 + rand() * 0.15));
  const score = 55 + Math.floor(rand() * 40);
  return { date: key, durationMinutes: duration, deepMinutes: deep, score };
}

function buildFocusSessions(date: Date, now: Date): FocusSession[] {
  const key = format(date, 'yyyy-MM-dd');
  const rand = seededRandom(key + 'focus');
  const isToday = format(date, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
  const progress = isToday ? workDayProgress(date, now) : 1;

  const sessionCount = 3 + Math.floor(rand() * 3);
  const visibleCount = Math.max(0, Math.round(sessionCount * progress));

  const sessions: FocusSession[] = [];
  let cursorMinutes = 9 * 60; // start at 9am

  for (let i = 0; i < sessionCount; i++) {
    const project = PROJECTS[Math.floor(rand() * PROJECTS.length)];
    const duration = 25 + Math.floor(rand() * 65);
    const gap = 5 + Math.floor(rand() * 25);

    const startedAt = new Date(date);
    startedAt.setHours(0, cursorMinutes, 0, 0);

    const isLast = i === sessionCount - 1;
    const isRunning = isToday && isLast && i < visibleCount &&
      cursorMinutes + duration > now.getHours() * 60 + now.getMinutes();

    if (i < visibleCount) {
      const endedAt = isRunning ? null : new Date(startedAt.getTime() + duration * 60000);
      sessions.push({
        id: `${key}-${i}`,
        project: project.name,
        color: project.color,
        startedAt: startedAt.toISOString(),
        endedAt: endedAt ? endedAt.toISOString() : null,
        durationMinutes: isRunning
          ? Math.max(1, Math.round((now.getTime() - startedAt.getTime()) / 60000))
          : duration,
      });
    }

    cursorMinutes += duration + gap;
  }

  return sessions;
}

export function generateMockData(): DashboardData {
  const now = new Date();
  const goals = getGoals();

  const weekDates = Array.from({ length: 7 }, (_, i) => subDays(now, 6 - i));

  const weekActivity = weekDates.map((d) => buildActivity(d, now));
  const weekSleep = weekDates.map((d) => buildSleep(d));
  const weekFocusSessions = weekDates.map((d) => buildFocusSessions(d, now));
  const weekFocus = weekFocusSessions.map((sessions, i) => ({
    date: weekDates[i].toISOString().slice(0, 10),
    totalMinutes: sessions.reduce((sum, s) => sum + s.durationMinutes, 0),
  }));

  const todayActivity = weekActivity[weekActivity.length - 1];
  const todaySleep = weekSleep[weekSleep.length - 1];
  const todayFocusSessions = weekFocusSessions[weekFocusSessions.length - 1];

  return {
    today: {
      activity: todayActivity,
      sleep: todaySleep,
      focus: {
        totalMinutes: todayFocusSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
        sessions: todayFocusSessions,
      },
    },
    week: {
      activity: weekActivity,
      sleep: weekSleep,
      focus: weekFocus,
    },
    goals,
    integrations: { fitbit: false, oura: false, toggl: false },
    dataSource: 'demo',
    lastUpdated: now,
  };
}
