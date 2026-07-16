export interface DailyActivity {
  date: string;
  steps: number;
  activeMinutes: number;
  calories: number;
  distance: number;
}

export interface SleepNight {
  date: string;
  durationMinutes: number;
  deepMinutes: number;
  score: number;
}

export interface FocusSession {
  id: string;
  project: string;
  color: string;
  startedAt: string;
  endedAt: string | null;
  durationMinutes: number;
}

export interface TodayFocus {
  totalMinutes: number;
  sessions: FocusSession[];
}

export interface DashboardData {
  today: {
    activity: DailyActivity;
    sleep: SleepNight;
    focus: TodayFocus;
  };
  week: {
    activity: DailyActivity[];
    sleep: SleepNight[];
    focus: { date: string; totalMinutes: number }[];
  };
  goals: Goals;
  integrations: {
    fitbit: boolean;
    oura: boolean;
    toggl: boolean;
  };
  dataSource: 'live' | 'demo';
  lastUpdated: Date;
}

export interface IntegrationTokens {
  togglApiToken?: string;
  fitbitClientId?: string;
  fitbitAccessToken?: string;
  fitbitRefreshToken?: string;
  ouraAccessToken?: string;
}

export interface Goals {
  steps: number;
  sleepMinutes: number;
  focusMinutes: number;
  calories: number;
  activeMinutes: number;
}
